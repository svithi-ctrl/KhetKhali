public class Dispatch {
    public static void main(String[] args) {
        if (args.length == 0) {
            System.out.println(System.getProperty("java.vendor.version"));
            return;
        }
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
