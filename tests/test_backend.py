"""Run with: python -m unittest discover -s tests -v"""
import sys
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'backend'))
import matching
from extraction import extract_details

class MatchingTests(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 12, 20, 2, 0, tzinfo=timezone.utc)
        self.pickup = {'location':'Ludhiana', 'crop':'Paddy', 'area':2, 'deadline':'2026-12-20T12:30:00+05:30'}
    def test_example_and_timezone(self):
        r = matching.check_eligibility(self.pickup, 'A', now=self.now)
        self.assertEqual((r['eligible'],r['travel'],r['collection'],r['total'],r['available'],r['tonnes']), (True,28,111,159,300,2.4))
        self.assertEqual(r, matching.check_eligibility({**self.pickup,'deadline':'2026-12-20T07:00:00Z'}, 'A', now=self.now))
    def test_expired(self):
        r=matching.check_eligibility({**self.pickup,'deadline':'2026-12-20T01:59:00Z'},'A',now=self.now)
        self.assertFalse(r['eligible']); self.assertIn('passed',r['reason'])
    def test_insufficient_time(self):
        r=matching.check_eligibility({**self.pickup,'deadline':(self.now+timedelta(minutes=158,seconds=59)).isoformat()},'A',now=self.now)
        self.assertFalse(r['eligible']); self.assertIn('158',r['reason'])
    def test_exact_boundary(self):
        r=matching.check_eligibility({**self.pickup,'deadline':(self.now+timedelta(minutes=159)).isoformat()},'A',now=self.now)
        self.assertTrue(r['eligible'])
    def test_capacity(self):
        r=matching.check_eligibility({**self.pickup,'area':5},'A',now=self.now)
        self.assertFalse(r['eligible']); self.assertIn('capacity',r['reason'])
    def test_unavailable_equipment(self):
        with patch.dict(matching.DEMO_CREWS['A'], {'equipment_available':False}):
            r=matching.check_eligibility(self.pickup,'A',now=self.now)
            self.assertFalse(r['eligible']); self.assertIn('unavailable',r['reason'])
    def test_missing_timezone(self):
        r=matching.check_eligibility({**self.pickup,'deadline':'2026-12-20T07:00:00'},'A',now=self.now)
        self.assertFalse(r['eligible']);self.assertIn('timezone',r['reason'])
    def test_bad_values(self):
        for field,value in [('crop','unknown'),('area',0),('area',float('nan')),('area',True),('deadline','invalid')]:
            with self.subTest(field=field,value=value):
                r=matching.check_eligibility({**self.pickup,field:value},'A',now=self.now)
                self.assertFalse(r['eligible']); self.assertTrue(r['reason'])
    def test_ranking(self):
        self.assertEqual([r['crew_id'] for r in matching.rank_crews(self.pickup,now=self.now)], ['C','A','B'])

class ExtractionTests(unittest.TestCase):
    now = datetime(2026,12,19,12,0,tzinfo=timezone.utc)
    def test_english(self):
        r=extract_details('I have 3 acres of paddy residue in Ludhiana. I need it collected by tomorrow morning at 8.',now=self.now)
        self.assertEqual((r['location'],r['crop'],r['area'],r['deadline']),('Ludhiana','Paddy',3,'2026-12-20T08:00:00+05:30'))
    def test_hinglish(self):
        r=extract_details('Mere khet mein 2 acre ki dhan ki parali hai, kal subah 7 baje tak uthwani hai. Location Moga hai.',now=self.now)
        self.assertEqual((r['location'],r['crop'],r['area'],r['deadline']),('Moga','Paddy',2,'2026-12-20T07:00:00+05:30'))
        self.assertIn('deadline',r['ambiguous_fields'])
    def test_hindi(self):
        r=extract_details('मेरे पास लुधियाना में 2 एकड़ धान की पराली है। कल सुबह 7 बजे तक उठवानी है।',now=self.now)
        self.assertEqual((r['location'],r['crop'],r['area'],r['deadline']),('लुधियाना','Paddy',2,'2026-12-20T07:00:00+05:30'))
    def test_missing_location(self):
        r=extract_details('2 acres paddy tomorrow morning at 8.',now=self.now)
        self.assertIsNone(r['location']);self.assertIn('location',r['missing_fields'])
    def test_evening(self):
        self.assertEqual(extract_details('tomorrow evening at 7 pm',now=self.now)['deadline'],'2026-12-20T19:00:00+05:30')
    def test_ambiguous_time(self):
        r=extract_details('tomorrow 7 baje',now=self.now)
        self.assertIsNone(r['deadline']);self.assertIn('deadline',r['ambiguous_fields'])
    def test_ambiguous_crop(self):
        r=extract_details('paddy and wheat',now=self.now)
        self.assertIsNone(r['crop']);self.assertIn('crop',r['ambiguous_fields'])
    def test_rule_source(self):
        self.assertEqual(extract_details('',now=self.now)['source'],'rules')


class OptionalAITests(unittest.TestCase):
    def setUp(self):
        import extraction
        self.module=extraction
        self.now=datetime(2026,12,19,12,0,tzinfo=timezone.utc)
    def test_offline_default_does_not_call_ai(self):
        with patch.dict('os.environ', {'PARALISETU_EXTRACTION_PROVIDER':'rules'}), patch.object(self.module,'_bedrock_extract') as ai:
            self.assertEqual(self.module.extract_details('2 acre paddy',now=self.now)['source'],'rules')
            ai.assert_not_called()
    def test_ai_unavailable_falls_back(self):
        with patch.dict('os.environ', {'PARALISETU_EXTRACTION_PROVIDER':'bedrock'}), patch.object(self.module,'_bedrock_extract',side_effect=RuntimeError('offline')):
            result=self.module.extract_details('2 acre paddy',now=self.now)
            self.assertEqual(result['source'],'rules'); self.assertEqual(result['area'],2); self.assertIn('fallback_reason',result)
    def test_invalid_ai_falls_back(self):
        with patch.dict('os.environ', {'PARALISETU_EXTRACTION_PROVIDER':'bedrock'}), patch.object(self.module,'_bedrock_extract',return_value={'area':-3}):
            self.assertEqual(self.module.extract_details('2 acre paddy',now=self.now)['source'],'rules')
    def test_valid_ai_requires_confirmation(self):
        result_data={'location':'Moga','crop':'Paddy','area':2,'deadline':'2026-12-20T01:30:00Z'}
        with patch.dict('os.environ', {'PARALISETU_EXTRACTION_PROVIDER':'bedrock'}), patch.object(self.module,'_bedrock_extract',return_value=result_data):
            result=self.module.extract_details('test',now=self.now)
            self.assertEqual(result['source'],'ai'); self.assertEqual(result['deadline'],'2026-12-20T07:00:00+05:30')
            self.assertEqual(set(result['ambiguous_fields']),{'location','crop','area','deadline'})

if __name__=='__main__': unittest.main()
