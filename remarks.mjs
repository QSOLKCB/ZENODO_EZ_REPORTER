// Entirely fictional corporate satire. No personal inputs or remote service.
export const corpus = Object.freeze(Object.fromEntries(Object.entries({
  "executive": [
    "Our committee remains admirably uninfluenced by the available facts.",
    "Intellectual curiosity is encouraged, subject to administrative approval.",
    "We recognise that independent verification can be an unreasonable burden on a quarterly schedule.",
    "Our executive dashboards demonstrate extraordinary consistency without the inconvenience of accuracy.",
    "We appreciate transparency, wherever applicable.",
    "We encourage intellectual diversity within the approved range of conclusions.",
    "Our commitment to listening is reflected in the number of listening committees we have established.",
    "Our decision-making process is so efficient that evidence rarely has time to intervene."
  ],
  "support": [
    "Thank you for bringing this fictional research to our attention. We apologise that it was previously available.",
    "Supporting evidence would have unnecessarily complicated the simulated process.",
    "We have carefully considered both sides of the imaginary argument and successfully removed one of them.",
    "Your fictional intellectual property is important to us. Its accessibility is an entirely separate matter.",
    "We encourage constructive scientific disagreement, preferably in another department.",
    "We appreciate your patience while we investigate the availability of our investigation."
  ],
  "appeal": [
    "Please attach the unavailable documentation to demonstrate its unavailability.",
    "Your appeal has been escalated to the department responsible for escalating appeals.",
    "We have reviewed the request to review the review. A further review has been recommended.",
    "Transparency is currently undergoing a transparency assessment.",
    "Your feedback is invaluable, which is why we have not assigned it a value."
  ],
  "sales": [
    "Our solution removes the friction of having a business requirement.",
    "The premium tier includes exclusive access to the reasons reasons are unavailable.",
    "Independent verification is available as an optional conceptual upgrade.",
    "A revolutionary alternative to solving problems: redefining the success metric.",
    "For maximum customer satisfaction, our satisfaction survey does not accept negative responses."
  ]
}).map(([k,v])=>[k,Object.freeze(v)])));
export function selectMessage(category,index){const list=Object.hasOwn(corpus,category)?corpus[category]:null;if(!list||!Number.isSafeInteger(index)||index<0)return null;return list[index%list.length];}
