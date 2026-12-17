// District index = module number. The final board covers the whole map.
export const ranks = ['Apprentice', 'Technician', 'Senior Technician', 'Network Lead'];
export const districts = [
  {name:'Lantern Line HQ', label:'Lantern Line HQ', icon:'garage', rank:0, area:'Training Centre'},
  {name:'Harbour Street', label:'Harbour Street', icon:'clinic', rank:0, area:'Harbour Street Clinic'},
  {name:'Residential street', label:'Residential', icon:'house', rank:1, area:'Home and small business'},
  {name:'School and library', label:'School & library', icon:'book', rank:1, area:'Speed and capacity'},
  {name:'Downtown', label:'City hall', icon:'hall', rank:2, area:'City hall and offices'},
  {name:'Business park', label:'Business park', icon:'office', rank:2, area:'Security calls'},
  {name:'Smart city', label:'Smart city', icon:'globe', rank:3, area:'Whole city · Capstone'}
];

export const tools = {
  tester: {name:'Cable tester', price:100, picture:0, use:'Checks whether the wires in a network cable reach the right pins.', for:'Job 1'},
  wifi: {name:'Wi-Fi analyser', price:250, picture:1, use:'Shows where the wireless signal is weak or channels overlap.', for:'Jobs 2 and 3'},
  fibre: {name:'Fibre kit', price:400, picture:2, use:'Helps you prepare fibre ends and check for light loss.', for:'Module 3'},
  packets: {name:'Packet viewer', price:350, picture:3, use:'Shows the addresses and protocols in packets on a network.', for:'Module 4'},
  security: {name:'Security toolkit', price:450, picture:4, use:'Checks for missing updates and gaps in security settings.', for:'Module 5'},
  speed: {name:'Speed meter', price:200, picture:5, use:'Measures how fast data moves and how long a reply takes.', for:'Module 3'},
  paint: {name:'Van paint job', price:175, picture:6, use:'Gives the service van a sunset orange finish. It drives just the same.', for:'Cosmetic'}
};

const clinic = 'Harbour Street Clinic';
function job(id, district, title, client, problem, pay, terms, tool) {
  return {id, district, title, client, problem, pay, terms, tool, minutes:25,
    url:id <= 3 ? '../3d/front-desk.html?visit='+id+'&from=city' : id === 18 ? '../opening-shift.html' : null};
}
// Later offers are previews. Only clinic jobs can issue a city payslip.
export const jobs = [
  job(1,1,'The front desk is dark',clinic,'Theo can’t open today’s bookings at reception.',300,'LAN, switch, Ethernet, client–server','tester'),
  job(2,1,'New computer, new rooms',clinic,'Theo’s new computer is offline and Ana needs Wi-Fi in both exam rooms.',400,'IP address, mask, access point, Wi-Fi','wifi'),
  job(3,1,'You lead the repair',clinic,'Ana’s tablet can’t reach the workspace. Ms. Ruiz wants everyone let in.',550,'LAN, access point, access privileges','wifi'),
  job(4,2,'New internet at home','The Bell family','The family’s new router can’t reach their internet provider.',500,'Modem, router, ISP, MAC address','tester'),
  job(5,2,'Guest Wi-Fi','Corner café','Guests need internet without access to the till.',550,'WPA encryption, LAN, guest network','wifi'),
  job(6,2,'Share files and a printer','Harbour Print Studio','Two designers need to share their files and a printer.',600,'Peer-to-peer, client–server, PAN, Bluetooth, DHCP','wifi'),
  job(7,3,'30 Chromebooks keep buffering','Bellwater School','The class video stalls when everyone presses play.',650,'Bandwidth, speed, latency, bottleneck','speed'),
  job(8,3,'Livestream on a budget','Public library','The library needs a clear livestream on a limited connection.',700,'Data compression, bandwidth, net neutrality','speed'),
  job(9,3,'Copper, fibre or wireless?','School and library board','Two buildings need a faster link within a fixed budget.',800,'Fibre-optic cable, copper, wireless','fibre'),
  job(10,4,'The city website won’t load','City hall','Residents can’t reach the city website by name.',850,'DNS, TCP/IP, packets, HTTPS','packets'),
  job(11,4,'Link three city offices','City services','Staff at three sites need to use the same services.',900,'MAN, WAN, routers, network protocols','packets'),
  job(12,4,'Move files to the cloud','Municipal archives','Archivists need remote access without losing control of files.',950,'Cloud network, internet, access privileges','packets'),
  job(13,5,'Ransomware at the office','Parkside Dental','Locked files have stopped the office from working.',1000,'Ransomware, backups, patches','security'),
  job(14,5,'The phishing email','Quayside Law','A fake sign-in message has reached the whole firm.',1050,'Phishing, social engineering, MFA','security'),
  job(15,5,'Online shop under attack','Bay Market','A flood of requests has shut shoppers out.',1100,'DDoS, botnet, firewall, proxy server','security'),
  job(16,5,'Staff working from home','Beacon Design','Remote staff need a safe way into the office network.',1150,'VPN, MFA, layers of security','security'),
  job(17,6,'Smart building sensors','City facilities team','The city wants to track room use while protecting privacy.',1200,'Internet of things, anonymity, data risks','wifi'),
  job(18,6,'Hospital night shift','Northgate General','Ward staff can’t open records or the medication chart.',1300,'Client–server, access privileges, data risks','tester'),
  job(19,6,'City-wide outage','Bellwater emergency team','Several sites lost service at once. Find the common cause.',1500,'WAN, DNS, packets, consequences for people','packets')
];

export const questions = {
  1:[
    ['How did Theo’s booking request travel through the switch on the clinic LAN? Describe the client–server exchange.', 'When Theo asked for bookings, the desk computer…'],
    ['Who else was affected when Theo could open bookings again? How did their day change?', 'At the front desk, this meant…'],
    ['What does the clinic gain by using one shared server? What could it lose if that server stops working?', 'Sharing one server helps because… but…']
  ],
  2:[
    ['How did the IP address and mask help Theo’s new computer decide whether the server was on its LAN?', 'The computer used the mask to compare…'],
    ['How did the access point change what Ana could do? Use a test from each exam room.', 'In room A, my test showed… In room B…'],
    ['What does Ana gain by using Wi-Fi instead of a cable? What could make it less reliable?', 'With Wi-Fi, Ana can… but…']
  ],
  3:[
    ['Why couldn’t Ana open the workspace even with her usual IP address? Trace the path from the tablet through the access point.', 'My first check showed… After the repair…'],
    ['How did your choice of access privileges affect Ana and Theo? Use one access test as evidence.', 'My test showed that… This matters to…'],
    ['Ms. Ruiz wants everyone to get in quickly. What would the clinic gain and risk by opening access to everyone?', 'I would tell Ms. Ruiz that… The trade-off is…']
  ]
};
