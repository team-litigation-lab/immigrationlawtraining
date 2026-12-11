/* ============================================================
   🌐 Las Vegas Website Simulators: one per day's Practice Lab (#day-N-web)
   Practice copies of the websites an immigration legal assistant in Las Vegas uses: the USCIS field office
   locator, the Clark County Clerk's marriage records, EOIR's Automated Case Information for the Las Vegas
   Immigration Court, the Clark County courts' public case search, and ICE's Online Detainee Locator.

   Each one is a PRACTICE COPY: a .example address that can never be reached, no seal or logo, a banner on every
   page that says so, and a link to the real website. Clients, A-numbers, case and certificate numbers are made up.
   Office addresses, hours, fees and filing rules are the real ones (checked December 2026); confirm them on the
   real website before relying on them for a client.

   Laid out like the Settlement course's portal simulations: the case file on the left (papers are added as
   you go), the website on the right with its menu, the page for the step lit, what the page shows, and
   "Your move". Step kinds: choice (one answer), fields (type what the page or the file shows), pick (select
   every item that applies, one point per item). Scored as a share of points; the latest attempt counts in the
   Scorecard's Skill Activities, like the day's five activities.
   ============================================================ */
window.WEBSIMS = {
  1: {
    id: 'w1', title: 'Finding the Right USCIS Office in Las Vegas', minutes: 10,
    client: 'Lucia Mendoza (lawful permanent resident, Las Vegas, NV 89121)',
    intro: 'Lucia Mendoza, a permanent resident who lives in Las Vegas, is a new client of Alvarez Immigration Law. Atty. Alvarez is preparing her naturalization application. Use the USCIS office locator to find the office that will handle Lucia’s case, learn how visits work there, and prepare her for her appointments. Today’s date is December 7, 2026.',
    site: {name: 'USCIS Office Locator', brand: 'FIND A USCIS OFFICE', tag: 'Field offices and Application Support Centers · practice copy',
      url: 'https://uscis-offices.lsh-practice.example', real: 'https://www.uscis.gov/about-us/find-a-uscis-office/field-offices', realName: 'uscis.gov', color: '#1B3A6B',
      nav: ['Field Office Locator', 'Office Details', 'Visiting an Office', 'Biometrics (ASC)']},
    brief: [
      'Client: Lucia Mendoza · lawful permanent resident since 2021 · home address 4120 E Desert Inn Rd, Las Vegas, NV 89121',
      'Matter: Form N-400, Application for Naturalization, being prepared by Atty. Alvarez',
      'Intake note: Lucia says she will “just drive over to the immigration office on Monday” to ask how long her case will take.'
    ],
    steps: [
      {t: 'fields', page: 'Field Office Locator', screen: ['Find the USCIS field office that serves your address. Enter a 5-digit ZIP code.'],
        q: 'Enter Lucia’s ZIP code in the locator.', fields: [{label: 'ZIP code', re: '^89121$', answer: '89121'}],
        fb: 'The office that serves you is set by your home address, so search with the ZIP code on the file: 89121.'},
      {t: 'fields', page: 'Office Details', screen: ['Results for ZIP 89121', 'Las Vegas Field Office', '5650 W. Badura Ave., Suite 100, Las Vegas, NV 89118', 'Serves Southern Nevada', 'Hours: by appointment only'],
        issues: {title: 'Office locator result (printed)', lines: ['ZIP 89121 → USCIS Las Vegas Field Office', '5650 W. Badura Ave., Suite 100, Las Vegas, NV 89118', 'By appointment only']},
        q: 'Log the office and its street address on Lucia’s file.', fields: [
          {label: 'Field office', re: 'las\\s*vegas', answer: 'Las Vegas Field Office'},
          {label: 'Street address', re: '5650\\s*(w|west)\\.?\\s*badura', answer: '5650 W. Badura Ave., Suite 100'}],
        fb: 'Lucia’s case belongs to the Las Vegas Field Office, 5650 W. Badura Ave., Suite 100, Las Vegas, NV 89118. Put it on the file so her notices can be checked against it.'},
      {t: 'choice', page: 'Visiting an Office', screen: ['Field offices do not take walk-ins. You must have an appointment to visit.', 'To ask for an appointment, call the USCIS Contact Center: 800-375-5283.', 'Bring your appointment notice and a government-issued photo ID.'],
        q: 'Lucia plans to drive to the office on Monday to ask how long her case will take. What do you tell the attorney and Lucia?', options: [
          {a: 'Field offices take no walk-ins: she needs an appointment, made through the USCIS Contact Center (800-375-5283). Note her question for Atty. Alvarez, who will speak to timing.', ok: true, fb: 'Right. Without an appointment she will be turned away. Questions about how long her case will take go to the attorney.'},
          {a: 'Tell her to go early on Monday: the line is shortest then', fb: 'The office does not take walk-ins at all. She needs an appointment.'},
          {a: 'Tell her the case will take about six months', fb: 'Never estimate timing for a client. That is the attorney’s call, using the official processing times.'}]},
      {t: 'pick', page: 'Biometrics (ASC)', screen: ['Application Support Center (ASC), Las Vegas', 'Biometrics (fingerprints, photo, signature) are taken by appointment only.', 'USCIS mails an appointment notice (Form I-797C) with the date, time and ASC address.', 'Bring: the appointment notice, and a valid government-issued photo ID. Permanent residents also bring their green card.'],
        q: 'Lucia’s biometrics notice will arrive after filing. Select everything she must bring to the appointment.', items: [
          {a: 'The biometrics appointment notice (Form I-797C)', ok: true},
          {a: 'Her green card (Permanent Resident Card)', ok: true},
          {a: 'A valid government-issued photo ID', ok: true},
          {a: 'A copy of the whole N-400 package'},
          {a: 'Her tax returns for the last five years'}],
        fb: 'The notice, her green card and a photo ID. The ASC takes fingerprints, a photo and a signature; it doesn’t review the case file.'},
      {t: 'choice', page: 'Biometrics (ASC)', issues: {title: 'Email from Lucia (December 7, 2026)', lines: ['“My friend says I can do my fingerprints any day at the Badura office before I even get a letter. Should I go this week?”']},
        q: 'Lucia asks if she can do her fingerprints this week, before any notice arrives. What is the accurate answer?', options: [
          {a: 'No: biometrics are by appointment, and the appointment comes from the notice USCIS mails after the N-400 is filed. Tell her to send you the notice as soon as it arrives.', ok: true, fb: 'Right. The ASC takes her only on the date in her notice. Ask her to send it to you the day it arrives so it goes on the calendar.'},
          {a: 'Yes: any ASC takes walk-ins for green card holders', fb: 'Biometrics are by appointment only, with the notice.'},
          {a: 'Tell her to ask her friend which day is best', fb: 'Give her the accurate rule: appointment notice first, then the ASC on that date.'}]},
      {t: 'choice', page: 'Office Details', q: 'Where do you record the office, the phone number and Lucia’s visit question?', options: [
          {a: 'In the firm’s case management system, on Lucia’s matter, with the date you checked the locator', ok: true, fb: 'Right. A dated note on the matter lets anyone on the team pick it up and shows where the information came from.'},
          {a: 'On a sticky note at your desk', fb: 'Notes that aren’t on the matter get lost. Record it in the case management system.'},
          {a: 'Nowhere: you can look it up again later', fb: 'Log it with the date. The team relies on the file, not on memory.'}]}
    ]
  },

  2: {
    id: 'w2', title: 'Ordering Official Proof of a Las Vegas Marriage', minutes: 10,
    client: 'Jordan Hayes (U.S. citizen petitioner) and Marco Bianchi (Italian national, beneficiary)',
    intro: 'Jordan Hayes, a U.S. citizen, married Marco Bianchi at a chapel in Las Vegas. Atty. Alvarez is preparing the I-130 and I-485. The couple uploaded the decorative certificate the chapel gave them. Use the Clark County Clerk’s marriage records to find the recorded marriage and order the official proof the package needs. Today’s date is December 8, 2026.',
    site: {name: 'Clark County Clerk: Marriage Records', brand: 'CLARK COUNTY CLERK', tag: 'Marriage record search · order proof of marriage · practice copy',
      url: 'https://marriage-records.lsh-practice.example', real: 'https://www.clarkcountynv.gov/government/elected_officials/county_clerk/', realName: 'clarkcountynv.gov (County Clerk)', color: '#0E5A55',
      nav: ['Marriage Record Search', 'Record Detail', 'Order Proof of Marriage', 'Payment']},
    brief: [
      'Clients: Jordan Hayes (U.S. citizen, petitioner) and Marco Bianchi (Italian national, beneficiary, entered on a B-2 visa)',
      'Married: June 20, 2026, at a wedding chapel on Las Vegas Blvd, Las Vegas, Nevada',
      'Client upload: a decorative certificate with gold borders, signed by the chapel’s officiant, titled “Certificate of Marriage”. No seal, no recording information.',
      'Atty. Alvarez: “The I-130 needs official proof of the marriage. Find the record and order what we need.”'
    ],
    steps: [
      {t: 'choice', page: 'Marriage Record Search', screen: ['Who keeps marriage records: the County Clerk issues marriage licenses and keeps the recorded certificate.', 'Proof of marriage: a certified copy of the marriage certificate, issued by the Clerk, certified on the front with a raised seal.', 'Keepsake certificates given at a ceremony, and certificates of vow renewal, are not records of marriage.'],
        q: 'Can the decorative chapel certificate the couple uploaded go in the I-130 as proof of the marriage?', options: [
          {a: 'No. Order a certified copy of the recorded marriage certificate from the Clark County Clerk', ok: true, fb: 'Right. The official proof is the certified copy from the Clerk, with its raised seal. The keepsake goes back to the couple.'},
          {a: 'Yes: it is signed by the officiant', fb: 'An officiant’s signature on a keepsake isn’t the recorded certificate. USCIS needs the certified copy from the Clerk.'},
          {a: 'Yes, if you attach the wedding photos', fb: 'Photos help show a genuine marriage, but they don’t replace the official marriage record.'}]},
      {t: 'fields', page: 'Marriage Record Search', screen: ['Search by the names of both spouses and the year of the marriage.'],
        q: 'Search the record: type the spouses’ last names and the year from the file.', fields: [
          {label: 'Spouse 1 last name', re: '^(hayes|bianchi)$', answer: 'Hayes'},
          {label: 'Spouse 2 last name', re: '^(hayes|bianchi)$', answer: 'Bianchi'},
          {label: 'Year of marriage', re: '^2026$', answer: '2026'}],
        fb: 'Hayes, Bianchi, 2026. Search with what the file says, not what you remember.'},
      {t: 'fields', page: 'Record Detail', screen: ['1 record found', 'HAYES, JORDAN & BIANCHI, MARCO', 'Date of marriage: 06/20/2026 · Clark County, Nevada', 'Marriage certificate no. MC-2026-0418827 (practice)', 'Recorded: 06/29/2026 · Status: RECORDED'],
        issues: {title: 'Marriage record (screen print)', lines: ['HAYES, JORDAN & BIANCHI, MARCO · married 06/20/2026, Clark County, NV', 'Certificate no. MC-2026-0418827 (practice) · recorded 06/29/2026']},
        q: 'Log the record on the file.', fields: [
          {label: 'Certificate number', re: '^MC\\W*2026\\W*0418827$', answer: 'MC-2026-0418827'},
          {label: 'Date of marriage (MM/DD/YYYY)', re: '^0?6/20/(20)?26$', answer: '06/20/2026'}],
        fb: 'MC-2026-0418827, married 06/20/2026. Check that the date matches the I-130 and the intake before you order.'},
      {t: 'fields', page: 'Order Proof of Marriage', screen: ['Certified marriage certificate (official proof of marriage): $20.00 each', 'Online orders: credit card; an online processing fee of 2% + $1.25 is added', 'Allow up to 3 weeks to receive your order'],
        q: 'Atty. Alvarez wants one certified copy for the package. What is the Clerk’s fee for one copy, before any online processing fee?', fields: [
          {label: 'Fee for one certified copy', re: '^\\$?\\s?20(\\.00)?$', answer: '$20.00'}],
        fb: '$20.00 per certified copy. Online, a processing fee of 2% + $1.25 is added.'},
      {t: 'pick', page: 'Payment', screen: ['Mail orders: send the request form with a money order, or a bank or cashier’s check, payable to “County Clerk”.', 'Personal checks and foreign-issued checks or money orders are not accepted.'],
        q: 'Jordan wants to order by mail. Select every payment the Clerk accepts by mail.', items: [
          {a: 'A money order payable to “County Clerk”', ok: true},
          {a: 'A cashier’s check payable to “County Clerk”', ok: true},
          {a: 'Jordan’s personal check'},
          {a: 'A money order Marco bought in Italy'}],
        fb: 'A money order or a bank or cashier’s check, payable to “County Clerk”. Personal checks and foreign-issued money orders come back.'},
      {t: 'choice', page: 'Payment', q: 'The Clerk says to allow up to 3 weeks. How do you handle the filing plan?', options: [
          {a: 'Tell Atty. Alvarez the copy is ordered, note the expected date on the calendar, and keep assembling the rest of the package', ok: true, fb: 'Right. The attorney decides whether to wait for the certified copy; you give her the date and keep the rest moving.'},
          {a: 'File now with the keepsake certificate and send the certified copy later', fb: 'The package goes out only when the attorney approves it, with the official proof.'},
          {a: 'Wait and say nothing until it arrives', fb: 'Tell the attorney. A three-week wait can change her filing plan.'}]}
    ]
  },

  3: {
    id: 'w3', title: 'Checking a Hearing at the Las Vegas Immigration Court', minutes: 10,
    client: 'Rafael Ortega (respondent in removal proceedings, Las Vegas)',
    intro: 'Rafael Ortega received a Notice to Appear and has retained Alvarez Immigration Law. He lives in Las Vegas, and his case is at the Las Vegas Immigration Court. Use EOIR’s Automated Case Information to find his next hearing, log it, and handle his questions within your role. Today’s date is December 9, 2026.',
    site: {name: 'EOIR Automated Case Information', brand: 'AUTOMATED CASE INFORMATION', tag: 'Immigration court case status by A-number · practice copy',
      url: 'https://eoir-acis.lsh-practice.example', real: 'https://acis.eoir.justice.gov/en/', realName: 'acis.eoir.justice.gov', color: '#3A2E5F',
      nav: ['Search by A-Number', 'Next Hearing', 'Court Information', 'Case Status']},
    brief: [
      'Client: Rafael Ortega · A-number A-099-001-234 (practice) · country of nationality: Guatemala',
      'Notice to Appear (Form I-862): served November 2, 2026; hearing “to be set”',
      'Rafael moved on December 4, 2026 from Henderson to 2207 W Cheyenne Ave, North Las Vegas, NV 89032. He has not told the court.'
    ],
    steps: [
      {t: 'fields', page: 'Search by A-Number', screen: ['Enter the 9-digit Alien Registration Number (A-number) and the country of nationality.'],
        q: 'Search Rafael’s case.', fields: [
          {label: 'A-number (9 digits)', re: '^a?\\W*099\\W*001\\W*234$', answer: '099001234'},
          {label: 'Country of nationality', re: '^guatemala$', answer: 'Guatemala'}],
        fb: 'Use the A-number and nationality from the Notice to Appear: 099-001-234, Guatemala.'},
      {t: 'fields', page: 'Next Hearing', screen: ['ORTEGA, RAFAEL · A-099-001-234', 'Next hearing: MASTER hearing · January 19, 2027 at 8:30 AM', 'Immigration Judge: (practice) Judge L. Navarro', 'Court: Las Vegas Immigration Court · 110 N. City Pkwy., Suite 400, Las Vegas, NV 89106'],
        issues: {title: 'ACIS result (screen print, December 9, 2026)', lines: ['ORTEGA, RAFAEL · A-099-001-234', 'MASTER hearing · 01/19/2027 · 8:30 AM', 'Las Vegas Immigration Court · 110 N. City Pkwy., Suite 400, Las Vegas, NV 89106']},
        q: 'Calendar the hearing.', fields: [
          {label: 'Hearing date (MM/DD/YYYY)', re: '^0?1/19/(20)?27$', answer: '01/19/2027'},
          {label: 'Time', re: '^0?8:30\\s*(am|a\\.m\\.)?$', answer: '8:30 AM'},
          {label: 'Type of hearing', re: 'master', answer: 'Master calendar hearing'}],
        fb: 'Master calendar hearing, January 19, 2027 at 8:30 AM. It goes on the attorney’s calendar today, with reminders.'},
      {t: 'choice', page: 'Court Information', screen: ['Las Vegas Immigration Court', '110 N. City Pkwy., Suite 400, Las Vegas, NV 89106', 'Open Monday to Friday, except federal holidays · public hours and filing window: 7:30 a.m. to 4:00 p.m.', 'Attorneys file electronically in ECAS (EOIR Courts & Appeals System).'],
        q: 'Atty. Alvarez asks how the firm files documents in this case. What is accurate?', options: [
          {a: 'The attorney files electronically in EOIR’s ECAS; the court’s filing window is open 7:30 a.m. to 4:00 p.m., Monday to Friday', ok: true, fb: 'Right. Represented cases are filed in ECAS. Note the window hours for anything that must go in person.'},
          {a: 'Mail everything to USCIS at the Badura office', fb: 'The case is now before the immigration court (EOIR), not USCIS.'},
          {a: 'Email the judge directly', fb: 'Nothing goes to a judge by email. Filings go through ECAS or the court’s filing window.'}]},
      {t: 'choice', page: 'Case Status', screen: ['Change of address: a respondent must tell the court of a new address within 5 days of moving, on Form EOIR-33/IC.', 'Notices are sent to the last address the court has.'],
        q: 'Rafael moved on December 4 and hasn’t told the court. What do you do?', options: [
          {a: 'Flag it to Atty. Alvarez today: an EOIR-33/IC change of address must reach the court within 5 days of the move, so the deadline is now', ok: true, fb: 'Right. The court sends notices to the last address it has. A missed notice can mean a missed hearing.'},
          {a: 'Wait until the hearing and tell the judge then', fb: 'The rule is 5 days from the move. Tell the attorney today.'},
          {a: 'File a USCIS change of address only', fb: 'USCIS and the immigration court keep separate addresses. The court needs its own form, the EOIR-33/IC.'}]},
      {t: 'choice', page: 'Next Hearing', issues: {title: 'Text from Rafael (December 9, 2026)', lines: ['“Do I really have to go in January? What happens if I can’t get off work?”']},
        q: 'Rafael asks what happens if he misses the hearing. What is the best reply?', options: [
          {a: 'Tell him he must attend, that missing a hearing can lead to an order of removal in his absence, and that Atty. Alvarez will call him about his questions', ok: true, fb: 'Right. That is accurate and stays in your role: the attorney talks with him about his case and his options.'},
          {a: 'Tell him it’s only a first hearing, so missing it is fine', fb: 'Never tell a client it is fine to miss a hearing. A judge can order removal in absentia.'},
          {a: 'Tell him his chances are good, so not to worry', fb: 'Don’t predict outcomes. That’s legal advice, and the attorney’s to give.'}]},
      {t: 'pick', page: 'Case Status', q: 'Select every item that goes in your note on Rafael’s file.', items: [
          {a: 'Hearing: master calendar, 01/19/2027, 8:30 AM, Las Vegas Immigration Court', ok: true},
          {a: 'Source and date: EOIR ACIS, checked 12/09/2026', ok: true},
          {a: 'Moved 12/04/2026; EOIR-33/IC due to the court; flagged to Atty. Alvarez', ok: true},
          {a: 'Your guess about how the judge will rule'}],
        fb: 'Facts, the source and date, and what was flagged. Predictions don’t go on the file.'}
    ]
  },

  4: {
    id: 'w4', title: 'Pulling a Court Disposition in Clark County', minutes: 10,
    client: 'Sofia Ramirez (adjustment of status applicant, Las Vegas)',
    intro: 'Sofia Ramirez is applying to adjust status. On intake she said she was arrested in Las Vegas in 2022. USCIS asks for the court records of every arrest. Use the Clark County courts’ public case search to find the right case, log it, and request the certified disposition. Today’s date is December 14, 2026.',
    site: {name: 'Clark County Courts: Public Case Search', brand: 'CLARK COUNTY COURTS', tag: 'Public case search by party, case number or attorney · practice copy',
      url: 'https://courts-portal.lsh-practice.example', real: 'https://www.clarkcountycourts.us/portal', realName: 'clarkcountycourts.us/portal', color: '#5A3A12',
      nav: ['Smart Search', 'Search Results', 'Case Detail', 'Records Requests']},
    brief: [
      'Client: Sofia Ramirez · date of birth 08/02/1994 · Las Vegas, NV',
      'Matter: Form I-485 (adjustment of status), with an I-130 filed by her U.S. citizen husband',
      'Intake note: “Arrested in Las Vegas in spring 2022 (shoplifting at a store on the Strip). Went to court, paid a fine.”',
      'Atty. Alvarez: “Find the case and get the certified disposition. Don’t tell Sofia what it means for her case.”'
    ],
    steps: [
      {t: 'fields', page: 'Smart Search', screen: ['Search by party name (Last, First), case number, attorney or bar number.'],
        q: 'Search by Sofia’s name, in the form the search asks for.', fields: [{label: 'Party name (Last, First)', re: '^ramirez\\s*,\\s*sofia$', answer: 'Ramirez, Sofia'}],
        fb: 'Last name, comma, first name: Ramirez, Sofia.'},
      {t: 'choice', page: 'Search Results', screen: ['2 cases found for RAMIREZ, SOFIA', '22-CR-004417 (practice) · State of Nevada v. Ramirez, Sofia · DOB 08/02/1994 · filed 04/11/2022 · Closed', '19-CR-011802 (practice) · State of Nevada v. Ramirez, Sofia M. · DOB 01/17/1979 · filed 09/03/2019 · Closed'],
        q: 'Two cases come up. Which one is Sofia’s?', options: [
          {a: '22-CR-004417: the date of birth matches the file (08/02/1994) and it was filed in spring 2022', ok: true, fb: 'Right. Match on more than the name: the date of birth and the dates the client gave.'},
          {a: '19-CR-011802: it is the older case', fb: 'That person was born in 1979. Same name, different person: never put someone else’s record in a client’s file.'},
          {a: 'Both: log every case with her name', fb: 'Only the case whose identifiers match is hers. The other belongs to a different Sofia Ramirez.'}]},
      {t: 'fields', page: 'Case Detail', screen: ['Case 22-CR-004417 (practice) · State of Nevada v. Ramirez, Sofia', 'Charge: Petit larceny (misdemeanor)', 'Disposition: 06/14/2022 · plea of guilty · fine $250.00 and 8 hours of community service', 'Case status: Closed 09/30/2022 (fine paid, community service completed)'],
        issues: {title: 'Case detail (screen print, December 14, 2026)', lines: ['22-CR-004417 (practice) · State of Nevada v. Ramirez, Sofia · DOB 08/02/1994', 'Petit larceny (misdemeanor) · guilty plea 06/14/2022 · fine $250, 8 hours community service', 'Closed 09/30/2022']},
        q: 'Log the case on Sofia’s file.', fields: [
          {label: 'Case number', re: '^22\\W*CR\\W*004417$', answer: '22-CR-004417'},
          {label: 'Disposition date (MM/DD/YYYY)', re: '^0?6/14/(20)?22$', answer: '06/14/2022'}],
        fb: '22-CR-004417, disposed 06/14/2022. Copy it exactly as the court shows it.'},
      {t: 'choice', page: 'Records Requests', screen: ['A screen print is not a certified record.', 'Certified copies of case records are requested from the Clerk’s records counter at the Regional Justice Center, 200 Lewis Ave., Las Vegas, NV 89101, or by mail. Have the case number ready.'],
        q: 'What do you get for the I-485 package?', options: [
          {a: 'A certified copy of the disposition from the court Clerk, requested with the case number', ok: true, fb: 'Right. USCIS wants the certified court record of what happened, not a screen print.'},
          {a: 'The screen print from the portal', fb: 'A screen print isn’t certified. Request the certified disposition from the Clerk.'},
          {a: 'A letter from Sofia explaining what happened', fb: 'Her explanation may help the attorney, but the package needs the certified court record.'}]},
      {t: 'pick', page: 'Case Detail', q: 'Select every item that goes in your note to Atty. Alvarez.', items: [
          {a: 'Case 22-CR-004417, petit larceny (misdemeanor), guilty plea 06/14/2022, fine and community service, closed 09/30/2022', ok: true},
          {a: 'The other Sofia Ramirez case was ruled out by date of birth', ok: true},
          {a: 'Certified disposition requested from the Clerk on 12/14/2026', ok: true},
          {a: 'Your view on whether this makes Sofia inadmissible'}],
        fb: 'The facts, what you ruled out and what you requested. Whether the record affects her case is the attorney’s judgment.'},
      {t: 'choice', page: 'Case Detail', issues: {title: 'Text from Sofia (December 14, 2026)', lines: ['“Did you find it? Is this going to ruin my green card?”']},
        q: 'Sofia asks if the case will ruin her green card. What do you say?', options: [
          {a: 'You found the record and are getting the certified copy; Atty. Alvarez will go over what it means for her case', ok: true, fb: 'Right. Confirm the work you did and route the legal question to the attorney.'},
          {a: 'It’s only a misdemeanor, so it won’t matter', fb: 'That is a legal conclusion. Only the attorney can advise her on it.'},
          {a: 'Don’t reply until the attorney has seen it', fb: 'Leaving her unanswered adds to her worry. Reply within your role and route the question.'}]}
    ]
  },

  5: {
    id: 'w5', title: 'Locating a Detained Relative, Confidentially', minutes: 10,
    client: 'Elena Torres (client) for her brother, Miguel Torres (detained)',
    intro: 'Elena Torres has retained Alvarez Immigration Law because her brother Miguel was taken into ICE custody in Las Vegas. Atty. Alvarez asks you to find where he is held using ICE’s Online Detainee Locator, log it securely, and handle calls about him without breaking confidentiality. Today’s date is December 10, 2026.',
    site: {name: 'ICE Online Detainee Locator', brand: 'ONLINE DETAINEE LOCATOR', tag: 'Search by A-number or by name and country of birth · practice copy',
      url: 'https://detainee-locator.lsh-practice.example', real: 'https://locator.ice.gov/odls/', realName: 'locator.ice.gov', color: '#22364F',
      nav: ['Search', 'Search Results', 'Facility Details', 'Contacting a Detainee']},
    brief: [
      'Client: Elena Torres (sister) · retainer signed December 10, 2026, for Miguel Torres’s matter',
      'Miguel Torres · date of birth 11/05/1990 · country of birth: Mexico · A-number unknown (Elena doesn’t have it)',
      'Elena: “He was picked up near our apartment in Las Vegas on December 8.”'
    ],
    steps: [
      {t: 'choice', page: 'Search', screen: ['Search with the A-number and country of birth, OR with the first name, last name and country of birth (date of birth optional).'],
        q: 'You don’t have Miguel’s A-number. How do you search?', options: [
          {a: 'By his first and last name and country of birth (Mexico), adding his date of birth to narrow it', ok: true, fb: 'Right. Without an A-number, the name and country of birth are required; the date of birth narrows the results.'},
          {a: 'By name only', fb: 'The locator also needs the country of birth.'},
          {a: 'You can’t search without an A-number', fb: 'You can: name and country of birth.'}]},
      {t: 'fields', page: 'Search', screen: ['Search by name and country of birth.'],
        q: 'Enter the search.', fields: [
          {label: 'Last name', re: '^torres$', answer: 'Torres'},
          {label: 'First name', re: '^miguel$', answer: 'Miguel'},
          {label: 'Country of birth', re: '^mexico$', answer: 'Mexico'}],
        fb: 'Torres, Miguel, Mexico (with date of birth 11/05/1990 if you want to narrow it).'},
      {t: 'fields', page: 'Search Results', screen: ['1 result', 'TORRES, MIGUEL · country of birth: Mexico · A-number 099-004-561 (practice)', 'Status: In ICE custody', 'Current facility: Henderson Detention Center, Henderson, NV', 'Contact: ERO Salt Lake City Field Office (covers Nevada)'],
        issues: {title: 'Detainee locator result (December 10, 2026)', lines: ['TORRES, MIGUEL · Mexico · A-099-004-561 (practice)', 'In ICE custody · Henderson Detention Center, Henderson, NV', 'ICE contact: ERO Salt Lake City Field Office']},
        q: 'Log where Miguel is held.', fields: [
          {label: 'A-number', re: '^a?\\W*099\\W*004\\W*561$', answer: 'A-099-004-561'},
          {label: 'Facility', re: 'henderson', answer: 'Henderson Detention Center'}],
        fb: 'A-099-004-561, Henderson Detention Center. Now the attorney can arrange a legal visit and file her notice of appearance.'},
      {t: 'choice', page: 'Contacting a Detainee', screen: ['Requests for case information about people held at the Henderson Detention Center go to the ERO Salt Lake City Field Office.', 'Letters to a detainee must include the inmate number issued by the Henderson Detention Center.'],
        q: 'Elena wants to mail Miguel a letter. What must be on it?', options: [
          {a: 'His inmate number issued by the Henderson Detention Center, with his name', ok: true, fb: 'Right. Without the facility’s inmate number the letter may not reach him.'},
          {a: 'His A-number only', fb: 'The facility needs the inmate number it issued.'},
          {a: 'Nothing special: his name is enough', fb: 'Letters need the inmate number the facility issued.'}]},
      {t: 'choice', page: 'Facility Details', issues: {title: 'Phone message slip (December 10, 2026, 3:15 p.m.)', lines: ['Caller: “Rick, Miguel’s boss.” Wants to know where Miguel is held and his A-number “to help.” Left a cell number.']},
        q: 'A caller who says he is Miguel’s employer asks where Miguel is held and for his A-number. What do you do?', options: [
          {a: 'Share nothing about Miguel’s matter; take a message and pass it to Atty. Alvarez', ok: true, fb: 'Right. The caller isn’t the client and hasn’t been authorized. Confidentiality covers even whether and where someone is held.'},
          {a: 'Give him the facility name, since it’s public on the locator', fb: 'Searchable or not, client information isn’t yours to share with someone who isn’t authorized.'},
          {a: 'Give him the A-number so he can search himself', fb: 'Never give out a client’s identifiers to an unverified caller.'}]},
      {t: 'pick', page: 'Facility Details', q: 'Select every safe way to record and share what you found.', items: [
          {a: 'A dated note on the matter in the firm’s case management system', ok: true},
          {a: 'A secure message to Atty. Alvarez with the A-number and facility', ok: true},
          {a: 'A photo of the screen sent to the office group chat'},
          {a: 'A text to Elena’s cousin, who also called asking'}],
        fb: 'Keep it in the firm’s systems and with the attorney. Group chats and unverified relatives are not authorized channels.'}
    ]
  }
};
