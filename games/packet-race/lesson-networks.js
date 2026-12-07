/* Packet Race: Learn first. Ten short cards covering every idea the 3.4 race asks about.
   Cards 1-7 follow textbook sections 3.4A-G. Cards 8-10 teach the course's concepts,
   contexts and how to judge evidence, which the race asks about but the 3.4 chapter doesn't teach. */
window.PACKET_RACE_LESSON = {
  kicker: "Learn first · 3.4 Networks",
  doneTitle: "Ready to race",
  doneText: "The race asks about everything on these cards. You can come back to them any time from the Packet Race home page.",
  cards: [
    {
      title: "Types of network",
      body: [
        "Networks are named by size. **PAN** (personal area network): the devices around one person. **LAN** (local area network): one building, like a school. **MAN** (metropolitan area network): a city. **WAN** (wide area network): across countries. The internet is the biggest WAN.",
        "Networks also differ in how they share data. In **client–server**, one central server stores the data and the clients ask it for what they need. In **peer-to-peer (P2P)**, every computer stores and shares data equally, with no central server."
      ],
      example: "Your watch, phone and earbuds talking to each other: a PAN. A bank linking its branches in five countries: a WAN.",
      source: "Textbook 3.4A",
      recap: "PAN, LAN, MAN, WAN by size; client–server vs peer-to-peer by how data is shared.",
      check: {
        q: "A school's 300 computers and printers are linked in one building. What type of network is it?",
        options: [
          { t: "PAN", why: "A PAN is only the devices around one person." },
          { t: "LAN", right: true, why: "One building or site is a local area network." },
          { t: "MAN", why: "A MAN covers a whole city." },
          { t: "WAN", why: "A WAN spreads across countries." }
        ]
      }
    },
    {
      title: "The hardware that builds a network",
      body: [
        "A **network interface card (NIC)** connects a device to the network. Every one has a **MAC address**, a unique ID fixed when it's made.",
        "A **hub** sends data to every device, whether they need it or not. A **switch** sends data only to the device it's for, so it wastes less bandwidth. A **wireless access point (WAP)** adds Wi-Fi to a building, and is cabled to a switch.",
        "A **router** moves data from one network to another along the best route. A **modem** converts the signal so it can travel over the phone or cable line to your internet provider (**ISP**)."
      ],
      source: "Textbook 3.4B",
      recap: "NIC and MAC address; hub shouts, switch delivers; router joins networks; modem connects to the ISP.",
      check: {
        q: "Which device adds Wi-Fi to a building and is cabled to a switch?",
        options: [
          { t: "A modem", why: "A modem connects the building to the internet provider." },
          { t: "A hub", why: "A hub is wired and sends data to every port." },
          { t: "A wireless access point (WAP)", right: true, why: "The WAP is the building's Wi-Fi, with a cable back to a switch." },
          { t: "A MAC address", why: "A MAC address is an ID, not a device." }
        ]
      }
    },
    {
      title: "How data travels",
      body: [
        "A **protocol** is a set of agreed rules for how data is formatted, sent and received. Both ends must follow the same rules.",
        "**TCP/IP**: TCP breaks data into small **packets** and numbers them so they can be put back together. IP adds the sender's and receiver's **IP addresses** so each packet can be routed. Packets can take different routes and still arrive as one file.",
        "An **IP address** is given to a device when it joins a network, by **DHCP**. A MAC address is fixed; an IP address can change.",
        "A **DNS server** turns a website name (like example.com) into its IP address. That lookup happens first, before your request can go anywhere."
      ],
      source: "Textbook 3.4C",
      recap: "protocols are shared rules; TCP makes and numbers packets, IP addresses them; DNS turns names into IP addresses.",
      check: {
        q: "Which address is given out by DHCP when a device joins a network, and can change?",
        options: [
          { t: "The IP address", right: true, why: "DHCP hands out IP addresses. Join another network and you get a different one." },
          { t: "The MAC address", why: "The MAC address is fixed in the hardware when it's made." },
          { t: "The URL", why: "A URL is a web page's address, not a device's." },
          { t: "The DNS name", why: "DNS names belong to websites, not your device." }
        ]
      }
    },
    {
      title: "Capacity and fairness",
      body: [
        "**Bandwidth** is how much data can be moved at one time. **Speed** is how long the data takes to arrive, in Mbps.",
        "**Compression** makes files smaller. **Lossy** compression (JPG, MP4) throws some data away forever. **Lossless** compression (PNG) can be turned back into the exact original.",
        "**Net neutrality** means internet providers treat all data equally. Without it, a provider could charge some websites for a \"fast lane\" and slow down everyone else."
      ],
      source: "Textbook 3.4C",
      recap: "bandwidth vs speed; lossy loses data, lossless doesn't; net neutrality treats all data equally.",
      check: {
        q: "A photo app saves a JPG, and some fine detail is gone for good. What kind of compression is this?",
        options: [
          { t: "Lossless", why: "Lossless can always be turned back into the exact original." },
          { t: "Lossy", right: true, why: "Lossy compression throws some data away forever to make the file smaller." },
          { t: "Encryption", why: "Encryption scrambles data. It doesn't make it smaller." },
          { t: "Net neutrality", why: "Net neutrality is about treating data equally, not file size." }
        ]
      }
    },
    {
      title: "Keeping a network secure",
      body: [
        "**Authentication** checks who you are: a username and strong password. **Multi-factor authentication (MFA)** adds a second proof, like a code on your phone or your fingerprint.",
        "A **firewall** inspects packets coming in and going out, and allows or blocks each one using a set of rules. A **proxy server** sits at the gateway; it can hide the network's address and filter websites.",
        "**Encryption** scrambles data so it can't be read if it's stolen, on a server's storage or over Wi-Fi (WPA)."
      ],
      source: "Textbook 3.4C: Security",
      recap: "authentication and MFA; firewalls check packets against rules; encryption makes stolen data unreadable.",
      check: {
        q: "Logging in needs your password and a code sent to your phone. What is this?",
        options: [
          { t: "A firewall", why: "A firewall checks packets, not people." },
          { t: "A proxy server", why: "A proxy forwards and filters requests." },
          { t: "Lossy compression", why: "Compression makes files smaller." },
          { t: "Multi-factor authentication (MFA)", right: true, why: "Two separate proofs of who you are: something you know and something you have." }
        ]
      }
    },
    {
      title: "Internet dilemmas",
      body: [
        "**Spam**: unwanted bulk email, mostly ads. **Social engineering** tricks people into giving access; **phishing** is a fake message asking for a password.",
        "**Hacking**: getting into a computer or network without permission. A **virus** is malware attached to a normal file. **Ransomware** locks your files and demands payment. WannaCry (2017) hit about 230,000 computers that hadn't installed a security update.",
        "A **DDoS** attack floods a website with requests from many hijacked computers until it goes offline.",
        "**Surveillance** is the close monitoring of people, for example cameras, location tracking or a government reading messages. Laws like Europe's **GDPR** give people the **right to be forgotten**: they can ask an organization to erase their data."
      ],
      source: "Textbook 3.4G",
      recap: "spam, phishing, hacking, viruses, ransomware, DDoS; surveillance; GDPR's right to be forgotten.",
      check: {
        q: "Malware hides inside a normal-looking file and spreads when someone opens it. What is it?",
        options: [
          { t: "A virus", right: true, why: "A virus attaches itself to a normal file or program." },
          { t: "Spam", why: "Spam is unwanted bulk email." },
          { t: "A DDoS attack", why: "A DDoS floods a website with requests." },
          { t: "Net neutrality", why: "That's about treating data equally." }
        ]
      }
    },
    {
      title: "The internet, the web and the IoT",
      body: [
        "The **internet** is the global network of networks: the cables, routers and protocols. The **World Wide Web** is one service that runs on it: web pages linked together, found by a **URL** and sent with **HTTP/HTTPS**. Email and video calls also use the internet but aren't the web.",
        "The web has changed: **Web 1.0** was mostly static pages to read. **Web 2.0**, the social web, let anyone post their own content. **Web 3.0** (the semantic web) aims for smarter, more personal services.",
        "The **internet of things (IoT)** is everyday objects that share data online: smart fridges, lightbulbs, doorbells, sensors."
      ],
      source: "Textbook 3.4E and 3.4F",
      recap: "the internet is the network; the web is one service on it; Web 1.0 → 2.0 → 3.0; the IoT is connected objects.",
      check: {
        q: "Ordinary users posting their own videos and comments was the big change of which stage of the web?",
        options: [
          { t: "Web 1.0", why: "Web 1.0 was mostly pages to read, made by people who could code." },
          { t: "Web 2.0", right: true, why: "Web 2.0, the social web, let anyone create content." },
          { t: "Web 3.0", why: "Web 3.0 is about smarter, more personal services." },
          { t: "The internet of things", why: "The IoT is connected objects, not user posts." }
        ]
      }
    },
    {
      title: "The seven concepts",
      body: [
        "Some race questions ask \"which concept fits best?\". Digital Society uses seven concepts:",
        "**Change**: how things develop over time. **Expression**: how people communicate and share ideas. **Identity**: who people are and how they're seen. **Power**: who has control, and over whom. **Space**: places and distances, real and online. **Systems**: parts working together. **Values and ethics**: what's right, fair or harmful.",
        "Pick the concept the question is really about, not one that's only loosely linked."
      ],
      example: "A video call app that grew from 10 million to 300 million users in a few months: **Change**. A platform deciding which posts you see first: **Power**.",
      source: "Course guide: the 2.x concepts",
      recap: "Change, Expression, Identity, Power, Space, Systems, Values and ethics.",
      check: {
        q: "A social media profile shows a carefully chosen version of who someone is. Which concept fits best?",
        options: [
          { t: "Systems", why: "Systems is about parts working together." },
          { t: "Space", why: "Space is about places and distances." },
          { t: "Identity", right: true, why: "It's about who someone is and how others see them." },
          { t: "Change", why: "Change is about development over time." }
        ]
      }
    },
    {
      title: "The contexts",
      body: [
        "Other questions ask \"which context is this?\". A context is the area of life where the technology has its effect. Digital Society uses seven:",
        "**Cultural**, **Economic** (money, jobs, trade), **Environmental**, **Health**, **Human knowledge**, **Political** (governments, laws, power over citizens) and **Social** (communities and relationships).",
        "Ask: whose life does this touch, and in what part of it?"
      ],
      example: "A fitness watch shares heart data with a doctor: **Health**. A country blocks a news website before an election: **Political**.",
      source: "Course guide: the 4.x contexts",
      recap: "Cultural, Economic, Environmental, Health, Human knowledge, Political, Social.",
      check: {
        q: "Online shopping closes local shops and changes what jobs exist in a town. Which context is this?",
        options: [
          { t: "Economic", right: true, why: "Money, jobs and trade are the economic context." },
          { t: "Health", why: "No one's health care is involved." },
          { t: "Environmental", why: "Nothing here is about the natural world." },
          { t: "Human knowledge", why: "It isn't about how we know or learn things." }
        ]
      }
    },
    {
      title: "Judging evidence",
      body: [
        "Some questions ask for the **strongest evidence** or the most **balanced** conclusion.",
        "Strong evidence is **measured**, **repeated** and comes from **more than one place or time**. One person's opinion is weak evidence.",
        "Two things happening together doesn't prove one caused the other. Something else may explain it.",
        "A balanced judgement names a benefit **and** a cost, and says when it holds."
      ],
      example: "Students who sleep with their phone nearby get less sleep. That's a link. It doesn't prove the phone causes it: stress could cause both.",
      recap: "measured, repeated, from several places; together isn't the same as caused; balance a benefit and a cost.",
      check: {
        q: "A study finds students who use laptops more get higher marks. What can you conclude?",
        options: [
          { t: "Laptops cause higher marks", why: "Together isn't the same as caused. Something else, like family income, could explain both." },
          { t: "Laptop use and marks are linked, but this doesn't prove one causes the other", right: true, why: "Right: it's a link. You'd need more evidence to show cause." },
          { t: "Laptops lower marks", why: "The study found the opposite link." },
          { t: "Nothing at all", why: "It does show a link, just not a cause." }
        ]
      }
    }
  ]
};
