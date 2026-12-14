// All text content that is likely to change lives here.

export const LINKS = {
  github: 'https://github.com/scgssk',
  linkedin: 'https://linkedin.com/in/scgssk',
  resume: '/resume.pdf',
  certificates: 'https://drive.google.com/drive/folders/12wxQQv_VwwaFh0wGA06EJ5ZTtjq9Gc1U?usp=sharing',
  study: 'https://github.com/scgssk/DAH_Inverse_Design',
  notebook: 'https://colab.research.google.com/github/scgssk/DAH_Inverse_Design/blob/Master/dah_rigid_inverse_design(final).ipynb',
}

export const SIMULATION = [
  {
    flow: 'airfoil',
    name: 'Airfoil Studio',
    text: 'Inverse design for wings. Give it a target lift and a Reynolds number, and it returns three to five different NACA airfoils, each re-checked in XFOIL and shown with error bars from wind-tunnel data.',
    facts: [['469,854', 'XFOIL cases in the training dataset']],
    link: 'https://github.com/scgssk/Airfoil-Designer',
  },
  {
    flow: 'cylinder',
    name: 'AI Fluid Dynamics Laboratory',
    text: 'Flow past a cylinder, solved by a classical Navier–Stokes solver and by three neural networks, then compared live in the browser.',
    bars: [['FNO', 2.3], ['PINN', 4.8], ['DeepONet', 9.3]],
    barNote: 'Error against the classical solver at Re = 20',
    link: 'https://github.com/scgssk/2D-Navier-Stokes-visualization',
  },
]

export const SOFTWARE = [
  { name: 'Sahayak AI', text: 'A mobile teaching assistant for low-resource classrooms. It writes stories, worksheets and lesson plans in several languages.', tools: 'React Native, Express, Gemini', link: 'https://github.com/scgssk/Sahayak-Ai' },
  { name: 'WebLite', text: 'An open-source language for building websites. Describe a site in a short YAML file and get finished HTML and CSS.', tools: 'Python, YAML', link: 'https://github.com/scgssk/WebLite-DSL', demo: 'https://weblite-tryit.vercel.app/' },
  { name: 'SheShield', text: 'A women’s safety app with emergency SOS alerts, live location sharing and safer route suggestions.', tools: 'React Native, Firebase, Google Maps', link: 'https://github.com/scgssk/SheShield' },
  { name: 'IronMind', text: 'Daily commitments, streaks and a full-screen focus timer, with AI that turns a regret into something to act on.', tools: 'React, Express, Gemini', link: 'https://github.com/scgssk/IronMind-Web' },
  { name: 'Multiplayer Quiz', text: 'A quiz game for several players at once.', tools: 'JavaScript', link: 'https://github.com/scgssk/QuizGame' },
]

export const EXPERIENCE = [
  { role: 'Full Stack Developer Intern', place: 'Qwicksoft Solutions, Chennai', when: 'Jul – Sep 2025', text: 'Built a React Native app for freight management, with real-time tracking and logistics data from live APIs.' },
  { role: 'Junior Java Developer and Scrum Master', place: 'Brainmint, Chennai', when: 'Feb – May 2025', text: 'Developed Java backend modules, ran stand-ups and planned sprints.' },
  { role: 'AI and ML Intern', place: 'Infosys Springboard', when: '', text: 'Trained models for prediction and classification with scikit-learn and TensorFlow.' },
]

export const EDUCATION = {
  degree: 'B.E. in Computer Science and Engineering',
  place: 'Meenakshi College of Engineering',
  when: '2022 – 2026',
  grade: '9.02',
}

export const SKILLS = [
  ['AI and simulation', 'Python, NumPy, pandas, scikit-learn, PyTorch, TensorFlow'],
  ['Web and mobile', 'JavaScript, React, React Native, Node.js, Express, Tailwind CSS'],
  ['Data and tools', 'MongoDB, SQL, Java, Git, Docker, Linux, n8n, Figma'],
]
