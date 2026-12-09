export const papers = [
  [
    "A-001",
    "The Thermodynamics of Meeting Rooms",
    "Applied bureaucracy"
  ],
  [
    "A-002",
    "A Unified Theory of Office Biscuits",
    "Experimental gastronomy"
  ],
  [
    "A-003",
    "Can a Spreadsheet Experience Regret?",
    "Computational philosophy"
  ],
  [
    "A-004",
    "The Entropy of Unread Email",
    "Information science"
  ],
  [
    "A-005",
    "Quantum Stapler Dynamics",
    "Office physics"
  ],
  [
    "A-006",
    "The Peer Review of Peer Review",
    "Recursive studies"
  ],
  [
    "A-007",
    "The Aerodynamics of Falling Paperwork",
    "Mechanical engineering"
  ],
  [
    "A-008",
    "Towards a Grand Unified Lunch Break",
    "Interdisciplinary research"
  ]
];
export function initial(){return {hidden:false,appeals:0,receipt:null};}
export function report(s,id){if(s.hidden||!papers.some(p=>p[0]===id))return s;return {hidden:true,appeals:0,receipt:id};}
export function appeal(s){return s.hidden?{...s,appeals:s.appeals+1}:s;}
export function reset(){return initial();}
