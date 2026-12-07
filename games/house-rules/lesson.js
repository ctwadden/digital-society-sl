/* House Rules: Learn first. Six cards that teach what the router settings mean.
   Chapter 3.4 covers MAC addresses, bandwidth, WPA, passwords, firewalls, filtering and
   surveillance. It doesn't teach priority, schedules, guest Wi-Fi or firmware, so these cards do. */
window.HOUSE_RULES_LESSON = {
  kicker: "Learn first · 3.4 Networks",
  doneTitle: "You're ready to run the router",
  doneText: "The family's messages are next. Every setting you saw on these cards is a tab in the router. Change them, run the day, and see who got what they needed.",
  cards: [
    {
      title: "Everyone shares one internet plan",
      body: [
        "A home internet plan has a limit: the most data per second the whole house can get. It's measured in **Mbps** (megabits per second). The textbook calls this **bandwidth**.",
        "Every device that's online takes a share. When the house wants more than the plan, something has to slow down. Video freezes, calls break up, games lag."
      ],
      example: "The plan is 25 Mbps. In this house a video call needs 4 to 6 Mbps, a stream 2 to 8, an online game 6, and a cloud backup up to 20. On a busy evening the family can easily want more than 25.",
      source: "Textbook 3.4C: Network capacity (bandwidth and speed).",
      recap: "the plan is a shared limit, measured in Mbps.",
      check: {
        q: "The plan is 25 Mbps. At 7 pm the house wants 32 Mbps. What happens?",
        options: [
          { t: "Some devices get less than they need, unless the router decides who goes first", right: true, why: "The plan can't stretch. 7 Mbps of wanting has to go unmet somewhere." },
          { t: "The router adds 7 Mbps for free", why: "The plan is a hard limit. The router can only share it out." },
          { t: "Nothing: Mbps only matters for downloads", why: "Calls and streams use Mbps too, every second they run." },
          { t: "Only the newest device slows down", why: "Without rules, every device fights for a share and all of them can suffer." }
        ]
      }
    },
    {
      title: "Priority decides who goes first",
      body: [
        "A router can give some devices **priority**. Network people call this **QoS** (quality of service). When the house wants more than the plan, the router serves **high** priority first, then **normal**, then **low**.",
        "Priority doesn't add bandwidth. It decides who waits. Put everything on high and it's the same as putting nothing on high."
      ],
      example: "The textbook's net neutrality debate is the same idea on a bigger scale: an internet provider choosing whose data goes first. In your house, you are the one choosing.",
      source: "Textbook 3.4C: net neutrality and net partiality.",
      recap: "high is served first; it shares out the plan, it doesn't grow it.",
      check: {
        q: "Grandpa's 7 pm video call keeps freezing while the kids stream. What's the best first fix?",
        options: [
          { t: "Set every device to high priority", why: "If everything is high, nothing goes first. The call still fights the streams." },
          { t: "Block Grandpa's tablet in the evening", why: "That stops the freezing by stopping the call. He needs the call." },
          { t: "Set Grandpa's tablet to high priority", right: true, why: "His call is served first, and the streams share what's left." },
          { t: "Restart the router at 7 pm", why: "A restart cuts everyone off and doesn't change who goes first." }
        ]
      }
    },
    {
      title: "Schedules use the MAC address",
      body: [
        "Every network device has a **MAC address**, a unique ID fixed into its hardware when it's made. It looks like 3C:22:FB:0A:40:99.",
        "A **schedule rule** tells the router: block this MAC address between these times. Because the MAC address belongs to the hardware, restarting the device or renaming it doesn't get round the rule.",
        "Set the times carefully. A rule that's too wide blocks things you didn't mean to block."
      ],
      source: "Textbook 3.4B: MAC address.",
      recap: "a schedule blocks one device's MAC address between two times.",
      check: {
        q: "Mo's tablet must be off at 9 pm on a school night, but cartoons before that are fine. Which rule fits?",
        options: [
          { t: "Block the tablet from 6 pm to 7 am", why: "That cuts off cartoons from 6 pm, which Dad said was fine." },
          { t: "Block the tablet from 9 pm to 7 am", right: true, why: "It goes off exactly at 9 and comes back in the morning." },
          { t: "Block the tablet all day", why: "Far too wide. Mo loses everything, including cartoons." },
          { t: "Change the tablet's name to 'Off'", why: "The router matches the MAC address, not the name. A name changes nothing." }
        ]
      }
    },
    {
      title: "Guests get their own Wi-Fi",
      body: [
        "A **guest network** is a second Wi-Fi with its own name and password. Visitors join it, so the main password never leaves the house.",
        "**Isolation** goes one step further: devices on the guest network can't see the family's devices (computers, the TV, a doorbell camera). They only reach the internet."
      ],
      example: "Without a guest network, someone reads the main password out loud. Now every visitor's phone, and anyone they share the password with, can see every device in the house.",
      recap: "a separate network for visitors, with isolation so they can't see your devices.",
      check: {
        q: "Aunt Bea and her son arrive tonight. Which setup keeps the family's devices private?",
        options: [
          { t: "Give them the main Wi-Fi password", why: "Now two phones you don't control can see everything on the main network." },
          { t: "Guest network with isolation on", right: true, why: "They get internet, but their phones can't reach the family's devices." },
          { t: "Guest network with isolation off", why: "Better than the main password, but their phones can still see the doorbell camera and PCs." },
          { t: "No Wi-Fi for guests", why: "Safe, but it doesn't do what Dad asked: they're meant to get Wi-Fi." }
        ]
      }
    },
    {
      title: "Lock the router itself",
      body: [
        "Three settings protect the router from outsiders:",
        "**Wi-Fi encryption** scrambles the signal so neighbours can't read it. **WEP** is old and can be cracked in minutes. **WPA2** is still okay. **WPA3** is the strongest.",
        "**The admin login** controls every setting. Routers ship with a default login like admin / admin, and attackers try it first. Change it.",
        "**Firmware updates** are the router's own software fixes. An update often closes a known security hole. Leaving it waiting leaves the hole open."
      ],
      example: "The WannaCry attack in 2017 spread through computers that hadn't installed an available security update. The fix existed; it just wasn't applied.",
      source: "Textbook 3.4C: Security (authentication, encryption with WPA).",
      recap: "strong encryption (WPA3), a new admin password, and updated firmware.",
      check: {
        q: "Which setting lets a stranger outside change every rule in the house?",
        options: [
          { t: "Firmware that is up to date", why: "Updated firmware closes holes. It doesn't open them." },
          { t: "WPA3 encryption", why: "WPA3 is the strongest Wi-Fi protection here." },
          { t: "A guest network with isolation", why: "That keeps visitors apart. It doesn't hand out control." },
          { t: "The default admin / admin login", right: true, why: "Anyone who knows the factory login can open the settings and change everything." }
        ]
      }
    },
    {
      title: "Monitoring: protection or spying?",
      body: [
        "A router can watch what devices do online. There's a big difference between two kinds:",
        "**Filtering** blocks whole categories (gambling, adult sites) and records nothing. The textbook's **proxy server** filters requests like this.",
        "**Logging** records every website a device visits, with times. That's **surveillance**: close monitoring of a person.",
        "More monitoring gives the parent more control and visibility, but costs the teenager privacy and trust. They may just switch to mobile data, where the router sees nothing at all."
      ],
      source: "Textbook 3.4C: proxy servers; 3.4G: surveillance. Concept: Power.",
      recap: "filtering blocks without recording; logging records everything. It's a trade-off of power and privacy.",
      check: {
        q: "Which setting blocks harmful sites on Jules's phone without recording what Jules reads?",
        options: [
          { t: "Log every website", why: "That records everything. It's the most surveillance, not the least." },
          { t: "Block categories only", right: true, why: "Harmful categories are blocked and nothing is recorded." },
          { t: "No monitoring", why: "Full privacy, but nothing harmful is blocked either." },
          { t: "Turn off Jules's Wi-Fi", why: "That's not monitoring, and Jules would just use mobile data." }
        ]
      }
    }
  ]
};
