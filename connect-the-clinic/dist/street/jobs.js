// Job scripts are local and synthetic. The city owns titles, pay and debriefs.
export const visits={
  4:{
    place:'Bell family home',sender:'Mrs. Bell',deadline:'Before the 10 am call',
    message:'I work from home and my laptop is offline. Nico, my 14-year-old, can’t get his console online either. We just bought a router. Can you help before my video call?',
    cards:[
      ['Who connects the house?', 'An internet service provider (ISP) connects customers to the internet. The street line carries signals between this house and the provider.', 'Think of a ferry company that connects an island to the mainland.', ['House','ISP','Internet']],
      ['Two boxes, two jobs', 'The modem translates the signal on this street line into a form the router can use. The router moves data between the home’s local area network (LAN) and the internet. Many devices share one connection.', 'A translator changes languages. A guide chooses the route.', ['Street signal','Modem','Router','Home LAN']],
      ['Which address matters?', 'A MAC address identifies a network interface on its local link. This ISP registers the router’s internet-facing MAC. An IP address can change. Routers use IP addresses to send data across networks.', 'A name tag identifies you. A delivery address says where to send a parcel.', ['Local link · MAC','Across networks · IP']],
      ['Find the outside port', 'LAN ports connect local devices. The WAN (wide area network) or Internet port faces the provider through the modem. Plugging the modem into LAN leaves this router without an outside route.', 'A hallway connects rooms. The front door leads outside.', ['Home LAN','Router','WAN port','Modem']]
    ],
    question:'If we plug the new router straight into the wall line, will the laptop get online?',
    outcome:'No. This wall line needs a modem. Both devices got replies once the modem reached WAN and the ISP recognized the router.',
    points:[['ports','Hall equipment','Wall line & ports'],['isp','Router label','Sticker & ISP call'],['test','Laptop & console','Check both devices']],
    hints:['Follow the route from the laptop. Where does the reply stop?', 'Compare the port at the end of the modem cable with the router’s outside port. Check the ISP line card too.', 'Connect the wall to the modem and move its existing lead to WAN. Read the WAN sticker, register that exact MAC with the ISP, then test again.'],
    test:'Check internet',intro:'Send a request from Mrs. Bell’s laptop and from Nico’s console.',
    fixed:'The modem now feeds the WAN port. The ISP registered the router’s MAC. Mrs. Bell can join her call and Nico can sign in.'
  },
  5:{
    place:'Corner café',sender:'Rosa',deadline:'Before the lunch rush',
    message:'We have one open Wi-Fi network. A customer’s phone just found my till. Can guests get online safely while our card terminal keeps taking payments? Please use the gear we have.',
    cards:[
      ['What can a passer-by read?', 'WPA encryption scrambles data on the Wi-Fi link. Devices with the right keys can read it. Use WPA2 or WPA3 with a strong passphrase. WEP is broken. Wi-Fi encryption ends at the access point. HTTPS can protect a web request farther along.', 'A locked pouch protects a letter on one leg of its trip.', ['Phone','Scrambled radio link','Access point']],
      ['Give guests a separate route', 'A guest network has its own Wi-Fi name and password. An isolation rule can let guests reach the internet while blocking access to the staff LAN. A password alone does not separate devices already inside.', 'A café guest can enter the dining room while the office stays locked.', ['Guest Wi-Fi','Internet ✓','Staff LAN ✕']],
      ['Who keeps an address?', 'DHCP automatically leases IP addresses to devices. A lease can change. A fixed (static) address stays the same. Here, the card terminal always looks for the till at one saved address.', 'A visitor gets an available seat. The cashier always works at the same counter.', ['Phone · DHCP lease','Till · fixed IP']]
    ],
    question:'With open Wi-Fi, can a customer’s phone reach the till?',
    outcome:'Yes, on Rosa’s original shared LAN. The isolation rule now blocks the till while guests can still browse.',
    points:[['staff','Staff Wi-Fi','Router & staff PC'],['till','Till & terminal','Address settings'],['guest','Guest phones','Guest Wi-Fi & access']],
    hints:['Which requests should get through? A phone with no connection proves very little.', 'Check both Wi-Fi passwords and the guest isolation rule. Look at the address saved in the terminal.', 'Choose WPA2 or WPA3 and the long staff phrase. Name the guest network, give it the long guest phrase and isolate it. Use a static till address and DHCP on phones. Restart and test.'],
    test:'Restart router & test',intro:'Simulate a new lease after a restart. Try both networks and capture an ordinary radio message.',
    fixed:'Guests can browse without reaching the till. The Wi-Fi sample is unreadable and the card terminal still finds the till after a restart.'
  },
  6:{
    place:'Harbour Print Studio',sender:'Priya & Jo',deadline:'Before the 3 pm print run',
    message:'Our shared folder goes home with Priya’s laptop. We also lose the printer after a restart. Help us pick a sharing plan, print from both desks and pair Priya’s drawing tablet.',
    cards:[
      ['Where do the files live?', 'With peer-to-peer (P2P) sharing, each computer can offer files directly to another. Its folder disappears when it leaves. In client–server sharing, both clients ask a server for files. A network-attached storage box (NAS) can stay on the LAN.', 'Borrow a sketchbook from a friend or leave it in a shared library.', ['P2P · Jo ↔ Priya','Jo → NAS ← Priya']],
      ['One desk or the whole studio?', 'Bluetooth pairs nearby devices. A personal area network (PAN) can link a drawing tablet to one laptop over a few metres. The studio’s local area network (LAN) connects both desks and the shared printer.', 'A PAN is like a pencil case. The LAN is like the whole art room.', ['Tablet','Bluetooth PAN','Laptop','Studio LAN']],
      ['Can both computers join in?', 'Interoperability means different systems can work together. Common protocols set the rules. Here both computers support SMB for files and IPP for printing. A DHCP reservation links the printer’s MAC address to the same IP each time it asks.', 'A standard plug fits matching sockets in different rooms.', ['Mac','SMB files · IPP print','Windows']]
    ],
    question:'If Priya takes her laptop home, can Jo still open the shared files?',
    outcome:'With the original P2P folder, no. The test depends on where the files live.',
    points:[['files','File shelf','Sharing plan & note'],['pair','Priya’s desk','Bluetooth tablet'],['print','Printer','MAC & reservation'],['protocol','Jo’s desk','Both computers']],
    hints:['Try taking the laptop away. Which problem affects both desks even when it is here?', 'Decide where the folder should live and record why. Compare the printer label with its reservation, and check which apps work on both systems.', 'Keep P2P with a reason, or buy and connect the NAS and explain why. Reserve the printer’s own MAC, use SMB and IPP, then pair the tablet with Priya. Restart and test.'],
    test:'Restart router & test',intro:'Open the client files, take Priya’s laptop away, then bring it back. Restart the router, print from both computers and try the tablet.',
    fixed:'Both computers can print after a restart. Priya’s tablet works over Bluetooth.'
  }
};
