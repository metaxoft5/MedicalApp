export type Doctor = {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  experience: string;
  image: string;
  about: string;
  reviews: number;
};

export type Appointment = {
  id: string;
  doctor: Doctor;
  date: string;
  time: string;
  type: 'Video' | 'In-person';
  status: 'Confirmed' | 'Pending' | 'Cancelled';
  location?: string;
};

export type Reminder = {
  id: string;
  name: string;
  time: string;
  active: boolean;
  dosage?: string;
  instructions?: string;
};

export type RecordFile = {
  id: string;
  name: string;
  date: string;
  size: string;
  type?: string;
};

export type ChatMessage = {
  id: string;
  from: 'doctor' | 'user';
  text: string;
  time: string;
};

export type UserProfile = {
  id: string;
  name: string;
  email: string;
};

export type AnalyticsPoint = {
  label: string;
  value: number;
  color?: string;
};

const drEmily: Doctor = {
  id: 'doc-1',
  name: 'Dr. Emily Carter',
  specialty: 'Cardiologist',
  rating: 4.9,
  experience: '12 yrs',
  image:
    'https://images.unsplash.com/photo-1550831107-1553da8c8464?auto=format&fit=crop&w=600&q=80',
  about:
    'Cardiologist focused on preventive care, lifestyle adjustments, and long-term heart health.',
  reviews: 214,
};

const drDaniel: Doctor = {
  id: 'doc-2',
  name: 'Dr. Daniel Hughes',
  specialty: 'Dentist',
  rating: 4.8,
  experience: '9 yrs',
  image:
    'https://images.unsplash.com/photo-1582719478145-bb4c6d4a26b4?auto=format&fit=crop&w=600&q=80',
  about: 'Gentle restorative dentistry with a focus on painless care and digital scans.',
  reviews: 156,
};

const drSofia: Doctor = {
  id: 'doc-3',
  name: 'Dr. Sofia Rossi',
  specialty: 'General',
  rating: 4.7,
  experience: '7 yrs',
  image:
    'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=600&q=80',
  about: 'Primary care for families, vaccinations, and rapid follow-ups via chat.',
  reviews: 189,
};

export const mockDoctors: Doctor[] = [drEmily, drDaniel, drSofia];

export const mockUpcomingAppointments: Appointment[] = [
  {
    id: 'apt-1',
    doctor: drEmily,
    date: 'Today',
    time: '10:30 AM',
    type: 'Video',
    status: 'Confirmed',
  },
  {
    id: 'apt-2',
    doctor: drSofia,
    date: 'Thu, Apr 10',
    time: '04:00 PM',
    type: 'In-person',
    status: 'Pending',
    location: 'City Medical Center',
  },
];

export const mockReminders: Reminder[] = [
  {id: '1', name: 'Atorvastatin 20mg', time: '8:00 AM', active: true, dosage: '1 tab'},
  {id: '2', name: 'Vitamin D3', time: '12:30 PM', active: false, dosage: '2 drops'},
  {id: '3', name: 'Metformin 500mg', time: '7:00 PM', active: true, dosage: '1 tab'},
];

export const mockRecords: RecordFile[] = [
  {id: 'r1', name: 'Blood Test.pdf', date: 'Mar 12', size: '0.8 MB', type: 'Lab'},
  {id: 'r2', name: 'MRI Scan.pdf', date: 'Feb 02', size: '4.1 MB', type: 'Imaging'},
  {id: 'r3', name: 'Discharge Summary.pdf', date: 'Jan 18', size: '0.5 MB', type: 'Report'},
];

export const mockChatMessages: ChatMessage[] = [
  {id: 'm1', from: 'doctor', text: 'Hi Alex, how are you feeling today?', time: '09:00'},
  {id: 'm2', from: 'user', text: 'Better! The new meds helped.', time: '09:02'},
  {id: 'm3', from: 'doctor', text: 'Great. Keep logging vitals daily.', time: '09:05'},
];

export const mockUser: UserProfile = {
  id: 'user-1',
  name: 'Alex Miller',
  email: 'alex.miller@mail.com',
};

export const mockAnalytics: AnalyticsPoint[] = [
  {label: 'Mon', value: 50},
  {label: 'Tue', value: 80},
  {label: 'Wed', value: 60},
  {label: 'Thu', value: 95, color: '#27AE60'},
  {label: 'Fri', value: 70},
];
