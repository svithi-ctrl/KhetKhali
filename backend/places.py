"""Rounded town centres and fictional crew bases for a Punjab demo."""
from math import radians, sin, cos, asin, sqrt
import re

TOWNS = {
    'Moga': (30.82,75.17), 'Jagraon': (30.79,75.47),
    'Ludhiana': (30.90,75.86), 'Faridkot': (30.67,74.76),
    'Firozpur': (30.93,74.61), 'Barnala': (30.38,75.55),
    'Bathinda': (30.21,74.95), 'Jalandhar': (31.33,75.58),
    'Amritsar': (31.63,74.87), 'Patiala': (30.34,76.39)
}
ALIASES = dict(zip('मोगा जगरांव लुधियाना फरीदकोट फिरोजपुर बरनाला बठिंडा जालंधर अमृतसर पटियाला'.split(),TOWNS))
ALIASES.update({'jagraon':'Jagraon','जगराओं':'Jagraon','ferozepur':'Firozpur','ਮੋਗਾ':'Moga','ਲੁਧਿਆਣਾ':'Ludhiana'})
BASES = {'A':(30.82,75.05),'B':(30.79,75.54),'C':(30.98,75.17)}

def town(text):
    name = re.split(r',|\s+punjab\b',text.strip().casefold(),flags=re.I)[0].strip()
    return ALIASES.get(name) or next((k for k in TOWNS if name==k.casefold()),None)

def distance(origin,destination):
    lat,lon = map(radians,origin)
    end,east = map(radians,destination)
    a = sin((lat-end)/2)**2+cos(lat)*cos(end)*sin((lon-east)/2)**2
    return max(1,round(1.2*12742*asin(sqrt(a)),1))
