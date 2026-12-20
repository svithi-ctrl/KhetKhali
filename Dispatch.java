public class Dispatch {
    // Each 0.1 acre adds a completion slot. The k-th earliest slot is the
    // earliest possible finish of k units, since a crew's slots are ordered.
    record Slot(int minute, String crew, int units) {}
    static void split(String[] args) {
        int demand = Integer.parseInt(args[1]), hundredths = Integer.parseInt(args[2]);
        int overhead = Integer.parseInt(args[3]);
        var slots = new java.util.ArrayList<Slot>();
        for (int i=4; i<args.length; i+=5) {
            String id = args[i];
            double km = Double.parseDouble(args[i+1]), speed = Double.parseDouble(args[i+2]);
            int rate = Integer.parseInt(args[i+3]), capacity = Integer.parseInt(args[i+4]);
            int arrival = (int)Math.ceil(km/speed*60);
            for(int u=1; u<=demand && u*hundredths<=capacity; u++) {
                int work = (u*hundredths*60+rate-1)/rate;
                slots.add(new Slot(arrival+work+overhead,id,u));
            }
        }
        slots.sort(java.util.Comparator.comparingInt(Slot::minute).thenComparing(Slot::crew));
        // Enumerate permitted crew subsets; return the optimum for each subset.
        for (int mask=1; mask<(1<<((args.length-4)/5)); mask++) {
            var enabled = new java.util.HashSet<String>();
            for(int i=4;i<args.length;i+=5)
                if ((mask & (1<<((i-4)/5)))!=0) enabled.add(args[i]);
            var chosen = new java.util.TreeMap<String,Slot>();
            int count=0;
            for(Slot s:slots) {
                if(!enabled.contains(s.crew())) continue;
                chosen.put(s.crew(),s);
                if(++count==demand) {
                    if(chosen.size()==enabled.size()) {
                        for(Slot v:chosen.values())
                            System.out.print(v.crew()+" "+v.units()+" "+v.minute()+" ");
                        System.out.println();
                    }
                    break;
                }
            }
        }
    }
    public static void main(String[] args) {
        if (args.length == 0) {
            System.out.println(System.getProperty("java.vendor.version"));
            return;
        }
        if (args[0].equals("split")) { split(args); return; }
        double tonnes = Double.parseDouble(args[0]);
        double distance = Double.parseDouble(args[1]), speed = Double.parseDouble(args[2]);
        double rate = Double.parseDouble(args[3]), capacity = Double.parseDouble(args[4]);
        boolean equipped = Boolean.parseBoolean(args[5]);
        long available = Long.parseLong(args[6]);
        int loading = Integer.parseInt(args[7]), buffer = Integer.parseInt(args[8]);
        long travel = (long)Math.ceil(distance / speed * 60);
        long collection = (long)Math.ceil(tonnes / rate * 60 + loading);
        long total = Math.addExact(Math.addExact(travel, collection), buffer);
        String decision = available < 0 ? "expired" : tonnes > capacity ? "capacity"
            : !equipped ? "equipment" : total > available ? "late" : "ok";
        System.out.println(travel + " " + collection + " " + total + " " + decision);
    }
}
