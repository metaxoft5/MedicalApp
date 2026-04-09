import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Animated,
  FlatList,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  Pressable,
  useWindowDimensions,
} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  CalendarCheck2,
  Clock3 as ClockIcon,
  FileArchive,
  FileText,
  Home as HomeIcon,
  MessageCircle,
  Mic,
  Pill,
  CheckCircle2,
  Star,
  Stethoscope,
  User as UserIcon,
  Video,
  ShieldCheck as ShieldIcon,
} from 'lucide-react-native';
import type {
  Doctor,
  Reminder,
  RecordFile,
  ChatMessage,
  UserProfile,
  Appointment,
  AnalyticsPoint,
} from './src/mockData';
import {
  mockDoctors,
  mockReminders,
  mockRecords,
  mockChatMessages,
  mockUser,
  mockUpcomingAppointments,
  mockAnalytics,
} from './src/mockData';

type ThemeMode = 'light' | 'dark';

type Theme = {
  mode: ThemeMode;
  palette: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
    muted: string;
    surface: string;
    border: string;
    error: string;
    shadow: string;
    cardOverlay: string;
    skeleton: string;
  };
};

type ScreenKey =
  | 'splash'
  | 'onboarding'
  | 'auth'
  | 'home'
  | 'doctors'
  | 'doctorProfile'
  | 'booking'
  | 'chat'
  | 'reminders'
  | 'records'
  | 'profile';

const lightPalette: Theme['palette'] = {
  primary: '#2D9CDB',
  secondary: '#27AE60',
  background: '#F7FAFC',
  text: '#1A202C',
  muted: '#718096',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  error: '#EB5757',
  shadow: 'rgba(45,156,219,0.14)',
  cardOverlay: 'rgba(255,255,255,0.7)',
  skeleton: 'rgba(226,232,240,0.8)',
};

const darkPalette: Theme['palette'] = {
  primary: '#5AB8FF',
  secondary: '#5CD591',
  background: '#0E1116',
  text: '#EEF2F7',
  muted: '#A0AEC0',
  surface: '#171B22',
  border: '#1F2630',
  error: '#FF7B7B',
  shadow: 'rgba(0,0,0,0.4)',
  cardOverlay: 'rgba(23,27,34,0.75)',
  skeleton: 'rgba(45,55,72,0.55)',
};

const onboardingSlides = [
  {
    title: 'Track your health',
    subtitle: 'Vitals, reminders, and analytics in one clear feed.',
    icon: 'health',
    bullets: ['Stay on top of vitals', 'AI symptom summaries', 'Keep everything in one place'],
    tint: '#E3F2FF',
  },
  {
    title: 'Book doctors instantly',
    subtitle: 'Search specialists, compare ratings, and confirm in 2 taps.',
    icon: 'booking',
    bullets: ['Specialists near you', 'Video or in-clinic', 'Clear pricing & ratings'],
    tint: '#E8FFF3',
  },
  {
    title: 'Stay on top of medications',
    subtitle: 'Smart reminders and refill nudges keep you on schedule.',
    icon: 'meds',
    bullets: ['Never miss a dose', 'Refill nudges', 'Share schedule with family'],
    tint: '#FFF6E8',
  },
];

const bookingDates = ['Tue 7 Apr', 'Wed 8 Apr', 'Thu 9 Apr', 'Fri 10 Apr'];
const bookingTimes = ['09:00 AM', '10:30 AM', '12:00 PM', '04:00 PM', '06:30 PM'];

function App(): React.JSX.Element {
  const [mode, setMode] = useState<ThemeMode>('light');
  const palette = useMemo(
    () => (mode === 'light' ? lightPalette : darkPalette),
    [mode],
  );

  return (
    <SafeAreaProvider>
      <StatusBar
        translucent
        barStyle={mode === 'light' ? 'dark-content' : 'light-content'}
        backgroundColor="transparent"
      />
      <SafeAreaView
        edges={['top', 'left', 'right']}
        style={[styles.root, {backgroundColor: palette.background}]}>
        <AppContent mode={mode} palette={palette} onToggleMode={() => setMode(mode === 'light' ? 'dark' : 'light')} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function AppContent({
  palette,
  mode,
  onToggleMode,
}: {
  palette: Theme['palette'];
  mode: ThemeMode;
  onToggleMode: () => void;
}) {
  const theme: Theme = useMemo(() => ({palette, mode}), [palette, mode]);
  const [screen, setScreen] = useState<ScreenKey>('splash');
  const [onboardingIndex, setOnboardingIndex] = useState(0);
  const [doctorData, setDoctorData] = useState<Doctor[]>(mockDoctors);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor>(mockDoctors[0]);
  const [reminders, setReminders] = useState<Reminder[]>(mockReminders);
  const [records, setRecords] = useState<RecordFile[]>(mockRecords);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(mockChatMessages);
  const [analytics, setAnalytics] = useState<AnalyticsPoint[]>(mockAnalytics);
  const [upcoming, setUpcoming] = useState<Appointment | null>(
    mockUpcomingAppointments[0] || null,
  );
  const [user, setUser] = useState<UserProfile | null>(mockUser);
  const [toast, setToast] = useState('');
  const toastOpacity = useRef(new Animated.Value(0)).current;
  const [isLoadingHome, setIsLoadingHome] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setScreen('onboarding'), 1200);
    const dataTimer = setTimeout(() => {
      setDoctorData(mockDoctors);
      setSelectedDoctor(mockDoctors[0]);
      setReminders(mockReminders);
      setRecords(mockRecords);
      setChatMessages(mockChatMessages);
      setAnalytics(mockAnalytics);
      setUpcoming(mockUpcomingAppointments[0] || null);
      setUser(mockUser);
      setIsLoadingHome(false);
    }, 700);
    return () => {
      clearTimeout(timer);
      clearTimeout(dataTimer);
    };
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    Animated.sequence([
      Animated.timing(toastOpacity, {
        toValue: 1,
        duration: 160,
        useNativeDriver: true,
      }),
      Animated.delay(1400),
      Animated.timing(toastOpacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start(({finished}) => {
      if (finished) {
        setToast('');
      }
    });
  };

  return (
    <View style={{flex: 1}}>
      {screen === 'splash' && <SplashScreen theme={theme} />}
      {screen === 'onboarding' && (
        <OnboardingScreen
          theme={theme}
          index={onboardingIndex}
          setIndex={setOnboardingIndex}
          onDone={() => setScreen('auth')}
          onSkip={() => setScreen('auth')}
        />
      )}
      {screen === 'auth' && (
        <AuthScreen
          theme={theme}
          onContinue={() => setScreen('home')}
          onToast={showToast}
        />
      )}
      {screen !== 'splash' && screen !== 'onboarding' && screen !== 'auth' && (
        <MainShell
          theme={theme}
          screen={screen}
          setScreen={setScreen}
          selectedDoctor={selectedDoctor}
          setSelectedDoctor={setSelectedDoctor}
          doctors={doctorData}
          reminders={reminders}
          setReminders={setReminders}
          isLoadingHome={isLoadingHome}
          records={records}
          setRecords={setRecords}
          chatMessages={chatMessages}
          setChatMessages={setChatMessages}
          upcoming={upcoming}
          analytics={analytics}
          user={user}
          onToast={showToast}
          onToggleMode={onToggleMode}
        />
      )}
      <Toast message={toast} theme={theme} opacity={toastOpacity} />
    </View>
  );
}

function SplashScreen({theme}: {theme: Theme}) {
  const pulse = useRef(new Animated.Value(0.9)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.9,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <View
      style={[
        styles.fill,
        {
          backgroundColor: theme.palette.background,
          alignItems: 'center',
          justifyContent: 'center',
        },
      ]}>
      <View style={[styles.blob, {backgroundColor: theme.palette.primary + '18', top: 120, left: -40}]} />
      <View style={[styles.blob, {backgroundColor: theme.palette.secondary + '16', bottom: 100, right: -20, width: 220, height: 220}]} />
      <Animated.View
        style={{
          transform: [{scale: pulse}],
          backgroundColor: theme.palette.surface,
          padding: 28,
          borderRadius: 20,
          shadowColor: theme.palette.shadow,
          shadowOpacity: 0.5,
          shadowRadius: 18,
          shadowOffset: {width: 0, height: 12},
          elevation: 12,
        }}>
        <Text style={[styles.logo, {color: theme.palette.primary}]}>MEDIX</Text>
      </Animated.View>
      <Text style={[styles.subtitle, {color: theme.palette.muted, marginTop: 16}]}>Your Health, Our Priority</Text>
      <Text style={{color: theme.palette.text, marginTop: 6}}>
        Book • Remind • Chat • Store
      </Text>
    </View>
  );
}

function OnboardingScreen({
  theme,
  index,
  setIndex,
  onDone,
  onSkip,
}: {
  theme: Theme;
  index: number;
  setIndex: (v: number) => void;
  onDone: () => void;
  onSkip: () => void;
}) {
  const sliderRef = useRef<FlatList>(null);
  const {width} = useWindowDimensions();

  const handleNext = () => {
    if (index === onboardingSlides.length - 1) {
      onDone();
      return;
    }
    const next = index + 1;
    setIndex(next);
    sliderRef.current?.scrollToIndex({index: next});
  };

  return (
    <View style={[styles.fill, {backgroundColor: theme.palette.background}]}> 
      <View style={{flexDirection: 'row', justifyContent: 'space-between', padding: 16}}>
        <Text style={{color: theme.palette.muted, fontWeight: '600'}}>Step {index + 1}/{onboardingSlides.length}</Text>
        <Pressable onPress={onSkip}>
          <Text style={{color: theme.palette.primary, fontWeight: '700'}}>Skip</Text>
        </Pressable>
      </View>
      <FlatList
        ref={sliderRef}
        data={onboardingSlides}
        keyExtractor={(item, idx) => item.title + idx}
        horizontal
        pagingEnabled
        snapToInterval={width}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={event => {
          const newIndex = Math.round(event.nativeEvent.contentOffset.x / width);
          setIndex(newIndex);
        }}
        renderItem={({item}) => (
          <View style={{width, padding: 24}}>
            <View style={styles.onboardingIllustration}>
              <View
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: 60,
                  backgroundColor: item.tint,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                <OnboardingIcon icon={item.icon} color={theme.palette.primary} />
              </View>
            </View>
            <Text
              style={[
                styles.title,
                {color: theme.palette.text, textAlign: 'center', marginTop: 12},
              ]}>
              {item.title}
            </Text>
            <Text
              style={[
                styles.subtitle,
                {
                  color: theme.palette.muted,
                  textAlign: 'center',
                  marginTop: 8,
                },
              ]}>
              {item.subtitle}
            </Text>
            <Surface theme={theme} style={{marginTop: 16}}>
              <View
                style={{
                  backgroundColor: item.tint,
                  borderRadius: 14,
                  padding: 14,
                  borderWidth: 1,
                  borderColor: theme.palette.border,
                }}>
                {item.bullets.map(point => (
                  <View
                    key={point}
                    style={{flexDirection: 'row', alignItems: 'center', marginBottom: 10}}>
                    <CheckCircle2 color={theme.palette.primary} size={18} />
                    <Text style={{marginLeft: 8, color: theme.palette.text, fontWeight: '700'}}>
                      {point}
                    </Text>
                  </View>
                ))}
              </View>
            </Surface>
          </View>
        )}
      />
      <View style={styles.onboardingDots}>
        {onboardingSlides.map((_, i) => (
          <View
            key={i}
            style={{
              width: i === index ? 28 : 10,
              height: 10,
              borderRadius: 6,
              marginHorizontal: 4,
              backgroundColor:
                i === index ? theme.palette.primary : theme.palette.border,
            }}
          />
        ))}
      </View>
      <PrimaryButton
        label={index === onboardingSlides.length - 1 ? 'Continue' : 'Next'}
        onPress={handleNext}
        theme={theme}
        style={{marginHorizontal: 24, marginBottom: 24}}
      />
    </View>
  );
}

function AuthScreen({
  theme,
  onContinue,
  onToast,
}: {
  theme: Theme;
  onContinue: () => void;
  onToast: (msg: string) => void;
}) {
  const [tab, setTab] = useState<'login' | 'signup'>('signup');
  const submit = () => {
    onToast(tab === 'signup' ? 'Account created' : 'Welcome back');
    onContinue();
  };
  return (
    <ScrollView
      style={{flex: 1, backgroundColor: theme.palette.background}}
      contentContainerStyle={{padding: 24}}>
      <Surface theme={theme} style={{marginBottom: 16}}>
        <Text style={[styles.title, {color: theme.palette.text}]}>Welcome to Medix</Text>
        <Text style={[styles.subtitle, {color: theme.palette.muted, marginTop: 4}]}>
          Unified bookings, reminders, chat, and records in one secure place.
        </Text>
        <View style={{flexDirection: 'row', marginTop: 12}}>
          <Badge label="Secure" theme={theme} icon={<ShieldIcon color={theme.palette.primary} size={14} />} />
          <Badge label="24/7" theme={theme} icon={<ClockIcon color={theme.palette.primary} size={14} />} />
          <Badge label="HIPAA-friendly" theme={theme} />
        </View>
      </Surface>
      <SegmentControl
        theme={theme}
        options={['Sign Up', 'Login']}
        selected={tab === 'signup' ? 'Sign Up' : 'Login'}
        onSelect={label => setTab(label === 'Sign Up' ? 'signup' : 'login')}
      />
      <LabeledInput theme={theme} label="Email" placeholder="name@email.com" />
      <LabeledInput theme={theme} label="Password" placeholder="••••••••" secureTextEntry />
      {tab === 'signup' && (
        <LabeledInput
          theme={theme}
          label="Confirm Password"
          placeholder="••••••••"
          secureTextEntry
        />
      )}
      <PrimaryButton
        label={tab === 'signup' ? 'Create account' : 'Login'}
        onPress={submit}
        theme={theme}
        style={{marginTop: 12}}
      />
      <Pressable
        onPress={() => {
          setTab('login');
          onToast('Reset link sent to your email');
        }}
        style={{marginTop: 12}}>
        <Text style={{color: theme.palette.primary, textAlign: 'center'}}>
          Forgot password?
        </Text>
      </Pressable>
    </ScrollView>
  );
}

function MainShell({
  theme,
  screen,
  setScreen,
  selectedDoctor,
  setSelectedDoctor,
  doctors,
  reminders,
  setReminders,
  isLoadingHome,
  records,
  setRecords,
  chatMessages,
  setChatMessages,
  upcoming,
  analytics,
  user,
  onToast,
  onToggleMode,
}: {
  theme: Theme;
  screen: ScreenKey;
  setScreen: (s: ScreenKey) => void;
  selectedDoctor: Doctor;
  setSelectedDoctor: (d: Doctor) => void;
  doctors: Doctor[];
  reminders: Reminder[];
  setReminders: (items: Reminder[]) => void;
  isLoadingHome: boolean;
  records: RecordFile[];
  setRecords: (items: RecordFile[]) => void;
  chatMessages: ChatMessage[];
  setChatMessages: (items: ChatMessage[]) => void;
  upcoming: Appointment | null;
  analytics: AnalyticsPoint[];
  user: UserProfile | null;
  onToast: (msg: string) => void;
  onToggleMode: () => void;
}) {
  const [tab, setTab] = useState<ScreenKey>('home');
  const [bookingState, setBookingState] = useState({date: bookingDates[0], time: bookingTimes[1]});

  useEffect(() => {
    if (screen !== 'home' && screen !== 'doctors' && screen !== 'chat' && screen !== 'reminders' && screen !== 'records' && screen !== 'profile') {
      return;
    }
    setTab(screen);
  }, [screen]);

  const goTab = (next: ScreenKey) => {
    setTab(next);
    setScreen(next);
  };

  return (
    <View style={styles.fill}>
      {tab === 'home' && (
        <HomeScreen
          theme={theme}
          onQuickAction={action => {
            if (action === 'doctor') goTab('doctors');
            if (action === 'reminder') goTab('reminders');
            if (action === 'records') goTab('records');
          }}
          isLoading={isLoadingHome}
          user={user}
          upcoming={upcoming}
          doctors={doctors}
          analytics={analytics}
          onToast={onToast}
        />
      )}
      {tab === 'doctors' && (
        <DoctorListScreen
          theme={theme}
          doctors={doctors}
          selectedDoctor={selectedDoctor}
          onSelect={doctor => {
            setSelectedDoctor(doctor);
            setScreen('doctorProfile');
          }}
        />
      )}
      {screen === 'doctorProfile' && (
        <DoctorProfileScreen
          theme={theme}
          doctor={selectedDoctor}
          onBook={() => setScreen('booking')}
          onBack={() => goTab('doctors')}
        />
      )}
      {screen === 'booking' && (
        <BookingScreen
          theme={theme}
          doctor={selectedDoctor}
          bookingState={bookingState}
          onChange={state => setBookingState(state)}
          onConfirm={() => {
            setScreen('home');
            onToast('Appointment booked');
          }}
          onBack={() => setScreen('doctorProfile')}
        />
      )}
      {tab === 'chat' && (
        <ChatScreen
          theme={theme}
          messages={chatMessages}
          setMessages={setChatMessages}
          onToast={onToast}
        />
      )}
      {tab === 'reminders' && (
        <ReminderScreen
          theme={theme}
          reminders={reminders}
          setReminders={setReminders}
          onToast={onToast}
        />
      )}
      {tab === 'records' && (
        <RecordsScreen
          theme={theme}
          records={records}
          setRecords={setRecords}
          onToast={onToast}
        />
      )}
      {tab === 'profile' && (
        <ProfileScreen theme={theme} onToggleMode={onToggleMode} mode={theme.mode} user={user} />
      )}

      {screen !== 'doctorProfile' && screen !== 'booking' && (
        <BottomNav
          theme={theme}
          current={tab}
          onSelect={goTab}
        />
      )}
    </View>
  );
}

function HomeScreen({
  theme,
  onQuickAction,
  isLoading,
  onToast,
  user,
  upcoming,
  doctors,
  analytics,
}: {
  theme: Theme;
  onQuickAction: (key: 'doctor' | 'reminder' | 'records') => void;
  isLoading: boolean;
  onToast: (msg: string) => void;
  user: UserProfile | null;
  upcoming: Appointment | null;
  doctors: Doctor[];
  analytics: AnalyticsPoint[];
}) {
  const [symptomText, setSymptomText] = useState('');
  const [symptomSummary, setSymptomSummary] = useState('');

  const generateSummary = () => {
    const base = symptomText.trim();
    const summary = base
      ? `Summary: ${base.slice(0, 80)}${base.length > 80 ? '…' : ''}\nRisk: mild\nRecommendation: book a ${base.toLowerCase().includes('chest') ? 'cardiology' : 'general'} consult and keep reminders on.`
      : 'No symptoms captured yet. Add a few words so we can summarize for your doctor.';
    setSymptomSummary(summary);
    onToast('AI summary drafted');
  };

  return (
    <ScrollView
      style={{flex: 1, backgroundColor: theme.palette.background}}
      contentContainerStyle={{padding: 20, paddingBottom: 140}}>
      <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
        <View>
          <Text style={[styles.subtitle, {color: theme.palette.muted}]}>Good Morning</Text>
          <Text style={[styles.title, {color: theme.palette.text}]}>{user?.name || 'Guest'}</Text>
        </View>
        <View style={[styles.avatar, {backgroundColor: theme.palette.primary + '22'}]}>
          <UserIcon color={theme.palette.primary} size={20} />
        </View>
      </View>

      <TextInput
        placeholder="Search doctor, specialty, or symptom"
        placeholderTextColor={theme.palette.muted}
        style={[
          styles.input,
          {
            borderColor: theme.palette.border,
            backgroundColor: theme.palette.surface,
            color: theme.palette.text,
          },
        ]}
      />

      <Surface theme={theme} style={{marginTop: 12}}>
        <Text style={[styles.subtitle, {color: theme.palette.muted}]}>Upcoming appointment</Text>
        {isLoading ? (
          <Skeleton theme={theme} height={64} style={{marginTop: 12}} />
        ) : (
          <>
            {upcoming ? (
              <View style={{flexDirection: 'row', marginTop: 12, alignItems: 'center'}}>
                <View style={{flex: 1}}>
                  <Text style={[styles.cardTitle, {color: theme.palette.text}]}>{upcoming.doctor.name}</Text>
                  <Text style={{color: theme.palette.muted, marginTop: 2}}>
                    {upcoming.date}, {upcoming.time} • {upcoming.type}
                  </Text>
                </View>
                <Badge
                  label={upcoming.status}
                  theme={theme}
                  tone={upcoming.status.toLowerCase() === 'confirmed' ? 'success' : 'default'}
                />
              </View>
            ) : (
              <Text style={{color: theme.palette.muted, marginTop: 8}}>No appointments booked yet.</Text>
            )}
          </>
        )}
      </Surface>

      <View style={{flexDirection: 'row', justifyContent: 'space-between', marginTop: 16}}>
        <QuickActionCard
          theme={theme}
          label="Book Doctor"
          icon={<CalendarCheck2 color={theme.palette.primary} size={24} />}
          onPress={() => onQuickAction('doctor')}
        />
        <QuickActionCard
          theme={theme}
          label="Medicines"
          icon={<Pill color={theme.palette.primary} size={24} />}
          onPress={() => onQuickAction('reminder')}
        />
        <QuickActionCard
          theme={theme}
          label="Reports"
          icon={<FileText color={theme.palette.primary} size={24} />}
          onPress={() => onQuickAction('records')}
        />
      </View>

      <SectionHeader theme={theme} title="Featured doctors" actionLabel="See all" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {doctors.map(doc => (
          <DoctorCard key={doc.name} theme={theme} doctor={doc} compact />
        ))}
      </ScrollView>

      <SectionHeader theme={theme} title="Health analytics" />
      <Surface theme={theme}>
        <View style={{flexDirection: 'row', alignItems: 'flex-end', height: 120}}>
          {analytics.map(point => (
            <View key={point.label} style={{flex: 1, alignItems: 'center'}}>
              <View
                style={{
                  width: 14,
                  height: point.value,
                  borderRadius: 8,
                  backgroundColor: point.color || theme.palette.primary,
                }}
              />
            </View>
          ))}
        </View>
        <Text style={{color: theme.palette.muted}}>Pulse vs. activity this week</Text>
      </Surface>

      <SectionHeader theme={theme} title="AI symptom checker" />
      <Surface theme={theme}>
        <Text style={{color: theme.palette.muted}}>
          Describe what you feel. We draft a pre-diagnosis for your doctor.
        </Text>
        <LabeledInput
          theme={theme}
          label="Symptoms"
          placeholder="e.g., chest tightness, shortness of breath"
          multiline
          value={symptomText}
          onChangeText={setSymptomText}
        />
        <PrimaryButton label="Generate quick summary" onPress={generateSummary} theme={theme} />
        {symptomSummary.length > 0 && (
          <Surface theme={theme} style={{backgroundColor: theme.palette.cardOverlay, marginTop: 10}}>
            <Text style={{color: theme.palette.text}}>{symptomSummary}</Text>
          </Surface>
        )}
      </Surface>

      <Surface theme={theme} style={{borderColor: theme.palette.error, borderWidth: 1}}>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
          <View>
            <Text style={[styles.cardTitle, {color: theme.palette.text}]}>Emergency SOS</Text>
            <Text style={{color: theme.palette.muted}}>Share location with nearby hospitals</Text>
          </View>
          <PrimaryButton
            label="Send"
            onPress={() => onToast('SOS dispatched to nearby hospitals')}
            theme={theme}
            small
            style={{backgroundColor: theme.palette.error}}
          />
        </View>
      </Surface>
    </ScrollView>
  );
}

function DoctorListScreen({
  theme,
  selectedDoctor,
  onSelect,
  doctors,
}: {
  theme: Theme;
  selectedDoctor: Doctor;
  onSelect: (doctor: Doctor) => void;
  doctors: Doctor[];
}) {
  const [filter, setFilter] = useState('All');
  const filtered = doctors.filter(doc =>
    filter === 'All' ? true : doc.specialty === filter,
  );

  return (
    <ScrollView
      style={{flex: 1, backgroundColor: theme.palette.background}}
      contentContainerStyle={{padding: 20, paddingBottom: 140}}>
      <SectionHeader theme={theme} title="Doctors" subtitle="Pick a specialist" />
      <View style={{flexDirection: 'row', flexWrap: 'wrap', marginVertical: 8}}>
        {['All', 'Cardiologist', 'Dentist', 'General'].map(item => (
          <Tag
            key={item}
            label={item}
            active={filter === item}
            theme={theme}
            onPress={() => setFilter(item)}
          />
        ))}
      </View>
      {filtered.length === 0 && (
        <Surface theme={theme}>
          <Text style={{color: theme.palette.muted}}>No doctors available right now.</Text>
        </Surface>
      )}
      {filtered.map(doc => (
        <DoctorCard
          key={doc.name}
          theme={theme}
          doctor={doc}
          onPress={() => onSelect(doc)}
          selected={selectedDoctor.name === doc.name}
        />
      ))}
    </ScrollView>
  );
}

function DoctorProfileScreen({
  theme,
  doctor,
  onBook,
  onBack,
}: {
  theme: Theme;
  doctor: Doctor;
  onBook: () => void;
  onBack: () => void;
}) {
  return (
    <ScrollView
      style={{flex: 1, backgroundColor: theme.palette.background}}
      contentContainerStyle={{padding: 20, paddingBottom: 140}}>
      <Pressable onPress={onBack}>
        <Text style={{color: theme.palette.primary}}>← Back</Text>
      </Pressable>
      <Surface theme={theme} style={{marginTop: 12}}>
        <View style={{flexDirection: 'row'}}>
          <Image source={{uri: doctor.image}} style={styles.profileImage} />
          <View style={{marginLeft: 12, flex: 1}}>
            <Text style={[styles.cardTitle, {color: theme.palette.text}]}>{doctor.name}</Text>
            <Text style={{color: theme.palette.muted}}>{doctor.specialty}</Text>
            <View style={{flexDirection: 'row', marginTop: 8}}>
              <Badge label={`${doctor.rating}`} icon={<Star color={theme.palette.primary} size={16} fill={theme.palette.primary} />} theme={theme} />
              <Badge label={doctor.experience} theme={theme} />
            </View>
          </View>
        </View>
        <Text style={{color: theme.palette.text, marginTop: 12, lineHeight: 20}}>
          {doctor.about}
        </Text>
        <Text style={{color: theme.palette.muted, marginTop: 8}}>
          {doctor.reviews} community reviews • 98% satisfaction
        </Text>
        <PrimaryButton label="Book Appointment" onPress={onBook} theme={theme} style={{marginTop: 16}} />
      </Surface>
    </ScrollView>
  );
}

function BookingScreen({
  theme,
  doctor,
  bookingState,
  onChange,
  onConfirm,
  onBack,
}: {
  theme: Theme;
  doctor: Doctor;
  bookingState: {date: string; time: string};
  onChange: (state: {date: string; time: string}) => void;
  onConfirm: () => void;
  onBack: () => void;
}) {
  const [confirmed, setConfirmed] = useState(false);

  const confirm = () => {
    setConfirmed(true);
    setTimeout(() => {
      setConfirmed(false);
      onConfirm();
    }, 1200);
  };

  return (
    <ScrollView
      style={{flex: 1, backgroundColor: theme.palette.background}}
      contentContainerStyle={{padding: 20, paddingBottom: 140}}>
      <Pressable onPress={onBack}>
        <Text style={{color: theme.palette.primary}}>← Back</Text>
      </Pressable>
      <SectionHeader theme={theme} title="Book appointment" subtitle={doctor.name} />
      <Text style={[styles.subtitle, {color: theme.palette.muted}]}>Select date</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginVertical: 12}}>
        {bookingDates.map(date => (
          <Tag
            key={date}
            label={date}
            active={bookingState.date === date}
            theme={theme}
            onPress={() => onChange({...bookingState, date})}
          />
        ))}
      </ScrollView>
      <Text style={[styles.subtitle, {color: theme.palette.muted}]}>Select time</Text>
      <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
        {bookingTimes.map(time => (
          <Tag
            key={time}
            label={time}
            active={bookingState.time === time}
            theme={theme}
            onPress={() => onChange({...bookingState, time})}
          />
        ))}
      </View>
      <Surface theme={theme} style={{marginTop: 16}}>
        <Text style={[styles.cardTitle, {color: theme.palette.text}]}>Summary</Text>
        <Text style={{color: theme.palette.muted, marginTop: 4}}>
          {bookingState.date} • {bookingState.time}
        </Text>
        <Text style={{color: theme.palette.muted}}>Video consultation • $35</Text>
      </Surface>
      <PrimaryButton
        label={confirmed ? 'Booked ✔' : 'Confirm booking'}
        onPress={confirm}
        theme={theme}
        style={{marginTop: 12}}
      />
    </ScrollView>
  );
}

function ChatScreen({
  theme,
  messages,
  setMessages,
  onToast,
}: {
  theme: Theme;
  messages: ChatMessage[];
  setMessages: (items: ChatMessage[]) => void;
  onToast: (msg: string) => void;
}) {
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      scrollRef.current?.scrollToEnd({animated: true});
    }, 60);
    return () => clearTimeout(timeout);
  }, [messages]);

  const send = () => {
    if (!draft.trim()) {
      return;
    }
    const now = new Date();
    const time = now.toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit'});
    const next: ChatMessage = {
      id: Date.now().toString(),
      from: 'user',
      text: draft.trim(),
      time,
    };
    setMessages([...messages, next]);
    setDraft('');
    onToast('Message sent');
  };

  return (
    <View style={{flex: 1, backgroundColor: theme.palette.background}}>
      <SectionHeader theme={theme} title="Consultation" subtitle="Chat with Dr. Emily Carter" style={{paddingHorizontal: 20, paddingTop: 16}} />
      <ScrollView ref={scrollRef} contentContainerStyle={{padding: 20}}>
        {messages.map((msg, idx) => (
          <View
            key={msg.id}
            style={{
              alignSelf: msg.from === 'user' ? 'flex-end' : 'flex-start',
              backgroundColor:
                msg.from === 'user'
                  ? theme.palette.primary
                  : theme.palette.surface,
              padding: 12,
              borderRadius: 16,
              marginBottom: 10,
              maxWidth: '80%',
            }}>
            <Text style={{color: msg.from === 'user' ? '#fff' : theme.palette.text}}>{msg.text}</Text>
            <Text
              style={{
                color: msg.from === 'user' ? '#E6F4FF' : theme.palette.muted,
                fontSize: 12,
                marginTop: 6,
              }}>
              {msg.time}
            </Text>
          </View>
        ))}
      </ScrollView>
      <View style={{flexDirection: 'row', padding: 16, alignItems: 'center'}}>
          <View style={{flexDirection: 'row', alignItems: 'center', marginRight: 10}}>
          <IconChip
            icon={<Mic color={theme.palette.text} size={18} />}
            onPress={() => onToast('Starting voice call')}
          />
          <View style={{width: 8}} />
          <IconChip
            icon={<Video color={theme.palette.text} size={18} />}
            onPress={() => onToast('Starting video call')}
          />
        </View>
        <TextInput
          placeholder="Type a message"
          placeholderTextColor={theme.palette.muted}
          value={draft}
          onChangeText={setDraft}
          style={[styles.input, {flex: 1, backgroundColor: theme.palette.surface, color: theme.palette.text}]}
        />
        <View style={{width: 10}} />
        <PrimaryButton label="Send" onPress={send} theme={theme} small />
      </View>
    </View>
  );
}

function ReminderScreen({
  theme,
  reminders,
  setReminders,
  onToast,
}: {
  theme: Theme;
  reminders: Reminder[];
  setReminders: (items: Reminder[]) => void;
  onToast: (msg: string) => void;
}) {
  const toggle = (id: string) => {
    setReminders(
      reminders.map(r => (r.id === id ? {...r, active: !r.active} : r)),
    );
  };
  const [newMedicine, setNewMedicine] = useState('');
  const [newTime, setNewTime] = useState('');

  const addReminder = () => {
    if (!newMedicine.trim()) {
      onToast('Add a medicine name');
      return;
    }
    const next: Reminder = {
      id: Date.now().toString(),
      name: newMedicine.trim(),
      time: newTime.trim() || '8:00 AM',
      active: true,
    };
    setReminders([next, ...reminders]);
    setNewMedicine('');
    setNewTime('');
    onToast('Reminder added');
  };

  return (
    <ScrollView
      style={{flex: 1, backgroundColor: theme.palette.background}}
      contentContainerStyle={{padding: 20, paddingBottom: 140}}>
      <SectionHeader theme={theme} title="Medication reminders" subtitle="Stay on schedule" />
      {reminders.map(reminder => (
        <Surface key={reminder.id} theme={theme}>
          <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
            <View>
              <Text style={[styles.cardTitle, {color: theme.palette.text}]}>{reminder.name}</Text>
              <Text style={{color: theme.palette.muted}}>{reminder.time}</Text>
            </View>
            <Switch
              value={reminder.active}
              onValueChange={() => toggle(reminder.id)}
              trackColor={{false: theme.palette.border, true: theme.palette.primary}}
              thumbColor={reminder.active ? '#fff' : theme.palette.surface}
            />
          </View>
        </Surface>
      ))}
      <Surface theme={theme}>
        <LabeledInput
          theme={theme}
          label="Medicine name"
          placeholder="e.g., Amoxicillin 500mg"
          value={newMedicine}
          onChangeText={setNewMedicine}
        />
        <LabeledInput
          theme={theme}
          label="Time"
          placeholder="e.g., 9:00 AM"
          value={newTime}
          onChangeText={setNewTime}
        />
        <PrimaryButton label="Add medicine" onPress={addReminder} theme={theme} />
      </Surface>
    </ScrollView>
  );
}

function RecordsScreen({
  theme,
  records,
  setRecords,
  onToast,
}: {
  theme: Theme;
  records: RecordFile[];
  setRecords: (items: RecordFile[]) => void;
  onToast: (msg: string) => void;
}) {
  const [newFile, setNewFile] = useState('');

  const addRecord = () => {
    const name = (newFile || 'New Report.pdf').trim();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const stamp = `${monthNames[now.getMonth()]} ${now.getDate()}`;
    const entry: RecordFile = {
      id: Date.now().toString(),
      name,
      date: stamp,
      size: '1.1 MB',
    };
    setRecords([entry, ...records]);
    setNewFile('');
    onToast('Report uploaded');
  };

  const download = (file: RecordFile) => {
    onToast(`Downloading ${file.name}`);
  };
  return (
    <ScrollView
      style={{flex: 1, backgroundColor: theme.palette.background}}
      contentContainerStyle={{padding: 20, paddingBottom: 140}}>
      <SectionHeader theme={theme} title="Medical records" subtitle="Upload and download" />
      <Surface theme={theme}>
        <LabeledInput
          theme={theme}
          label="File name"
          placeholder="e.g., Chest X-Ray.pdf"
          value={newFile}
          onChangeText={setNewFile}
        />
        <PrimaryButton label="Upload new report" onPress={addRecord} theme={theme} />
      </Surface>
      {records.map(file => (
        <Surface key={file.name} theme={theme}>
          <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
            <View>
              <Text style={[styles.cardTitle, {color: theme.palette.text}]}>{file.name}</Text>
              <Text style={{color: theme.palette.muted}}>
                {file.date} • {file.size}
              </Text>
            </View>
            <PrimaryButton label="Download" onPress={() => download(file)} theme={theme} small />
          </View>
        </Surface>
      ))}
    </ScrollView>
  );
}

function ProfileScreen({
  theme,
  onToggleMode,
  mode,
  user,
}: {
  theme: Theme;
  onToggleMode: () => void;
  mode: ThemeMode;
  user: UserProfile | null;
}) {
  return (
    <ScrollView
      style={{flex: 1, backgroundColor: theme.palette.background}}
      contentContainerStyle={{padding: 20}}>
      <SectionHeader theme={theme} title="Profile" />
      <Surface theme={theme}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <View style={[styles.avatarLarge, {backgroundColor: theme.palette.primary + '22'}]}>
            <UserIcon color={theme.palette.primary} size={26} />
          </View>
          <View style={{marginLeft: 12}}>
            <Text style={[styles.cardTitle, {color: theme.palette.text}]}>{user?.name || 'Guest User'}</Text>
            <Text style={{color: theme.palette.muted}}>{user?.email || 'guest@email.com'}</Text>
          </View>
        </View>
      </Surface>
      <Surface theme={theme}>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
          <View>
            <Text style={[styles.cardTitle, {color: theme.palette.text}]}>Dark mode</Text>
            <Text style={{color: theme.palette.muted}}>Portfolio friendly toggle</Text>
          </View>
          <Switch
            value={mode === 'dark'}
            onValueChange={onToggleMode}
            trackColor={{false: theme.palette.border, true: theme.palette.primary}}
            thumbColor={'#fff'}
          />
        </View>
      </Surface>
      <Surface theme={theme}>
        <Text style={[styles.cardTitle, {color: theme.palette.text}]}>Settings</Text>
        <Text style={{color: theme.palette.muted, marginTop: 4}}>Notifications, privacy, logout</Text>
      </Surface>
      <PrimaryButton label="Logout" onPress={() => {}} theme={theme} style={{backgroundColor: theme.palette.error}} />
    </ScrollView>
  );
}

function BottomNav({
  theme,
  current,
  onSelect,
  disabled,
}: {
  theme: Theme;
  current: ScreenKey;
  onSelect: (s: ScreenKey) => void;
  disabled?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const tabs: {key: ScreenKey; label: string; icon: 'home' | 'doctors' | 'chat' | 'records' | 'user'}[] = [
    {key: 'home', label: 'Home', icon: 'home'},
    {key: 'doctors', label: 'Doctors', icon: 'stethoscope'},
    {key: 'chat', label: 'Chat', icon: 'chat'},
    {key: 'records', label: 'Records', icon: 'records'},
    {key: 'profile', label: 'Profile', icon: 'user'},
  ];

  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        paddingBottom: Math.max(insets.bottom, 8),
        backgroundColor: theme.palette.surface,
        borderTopWidth: 1,
        borderColor: theme.palette.border,
        opacity: disabled ? 0.4 : 1,
      }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: 6,
          paddingTop: 10,
        }}>
        {tabs.map(tab => {
          const active = current === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => !disabled && onSelect(tab.key)}
              style={({pressed}) => ({
                flex: 1,
                alignItems: 'center',
                paddingVertical: 6,
                transform: [{scale: pressed ? 0.97 : 1}],
              })}>
              <TabIcon icon={tab.icon} color={active ? theme.palette.primary : theme.palette.muted} />
              <Text
                style={{
                  color: active ? theme.palette.primary : theme.palette.muted,
                  fontWeight: active ? '700' : '500',
                }}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function SectionHeader({
  theme,
  title,
  subtitle,
  actionLabel,
  onAction,
  style,
}: {
  theme: Theme;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: object;
}) {
  return (
    <View style={[{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, marginBottom: 8}, style]}>
      <View>
        <Text style={[styles.cardTitle, {color: theme.palette.text}]}>{title}</Text>
        {subtitle && (
          <Text style={{color: theme.palette.muted, marginTop: 2}}>{subtitle}</Text>
        )}
      </View>
      {actionLabel && (
        <Pressable onPress={onAction}>
          <Text style={{color: theme.palette.primary}}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

function Surface({theme, children, style}: {theme: Theme; children: React.ReactNode; style?: object}) {
  return (
    <View
      style={[
        {
          backgroundColor: theme.palette.surface,
          padding: 16,
          borderRadius: 16,
          marginVertical: 8,
          borderWidth: 1,
          borderColor: theme.palette.border,
          shadowColor: theme.palette.shadow,
          shadowOffset: {width: 0, height: 10},
          shadowOpacity: 0.08,
          shadowRadius: 20,
          elevation: 6,
        },
        style,
      ]}>
      {children}
    </View>
  );
}

function PrimaryButton({
  label,
  onPress,
  theme,
  style,
  small,
}: {
  label: string;
  onPress: () => void;
  theme: Theme;
  style?: object;
  small?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({pressed}) => [
        {
          backgroundColor: theme.palette.primary,
          paddingVertical: small ? 8 : 14,
          paddingHorizontal: small ? 12 : 16,
          borderRadius: 12,
          alignItems: 'center',
          transform: [{scale: pressed ? 0.98 : 1}],
        },
        style,
      ]}>
      <Text style={{color: '#fff', fontWeight: '600'}}>{label}</Text>
    </Pressable>
  );
}

function QuickActionCard({
  theme,
  label,
  icon,
  onPress,
}: {
  theme: Theme;
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({pressed}) => [
        {
          backgroundColor: theme.palette.surface,
          borderRadius: 16,
          padding: 12,
          width: '31%',
          borderWidth: 1,
          borderColor: theme.palette.border,
          shadowColor: theme.palette.shadow,
          shadowOpacity: 0.1,
          shadowRadius: 12,
          elevation: 4,
          transform: [{translateY: pressed ? 2 : 0}],
        },
      ]}>
      <View style={{height: 24, justifyContent: 'center'}}>{icon}</View>
      <Text style={{marginTop: 6, color: theme.palette.text, fontWeight: '600'}}>
        {label}
      </Text>
    </Pressable>
  );
}

function DoctorCard({
  theme,
  doctor,
  onPress,
  compact,
  selected,
}: {
  theme: Theme;
  doctor: Doctor;
  onPress?: () => void;
  compact?: boolean;
  selected?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({pressed}) => [
        {
          width: compact ? 220 : '100%',
          marginRight: compact ? 12 : 0,
        },
        pressed && {transform: [{scale: 0.98}]},
      ]}>
      <Surface
        theme={theme}
        style={{
          borderColor: selected ? theme.palette.primary : theme.palette.border,
        }}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <Image source={{uri: doctor.image}} style={styles.doctorImage} />
          <View style={{marginLeft: 10, flex: 1}}>
            <Text style={[styles.cardTitle, {color: theme.palette.text}]}>{doctor.name}</Text>
            <Text style={{color: theme.palette.muted}}>{doctor.specialty}</Text>
            <View style={{flexDirection: 'row', marginTop: 6}}>
              <Badge
                label={`${doctor.rating}`}
                icon={<Star color={theme.palette.primary} size={14} fill={theme.palette.primary} />}
                theme={theme}
              />
              <Badge label={doctor.experience} theme={theme} />
            </View>
          </View>
        </View>
      </Surface>
    </Pressable>
  );
}

function LabeledInput({
  theme,
  label,
  placeholder,
  multiline,
  secureTextEntry,
  value,
  onChangeText,
}: {
  theme: Theme;
  label: string;
  placeholder?: string;
  multiline?: boolean;
  secureTextEntry?: boolean;
  value?: string;
  onChangeText?: (text: string) => void;
}) {
  return (
    <View style={{marginBottom: 12}}>
      <Text style={{color: theme.palette.muted, marginBottom: 6}}>{label}</Text>
      <TextInput
        placeholder={placeholder}
        placeholderTextColor={theme.palette.muted}
        secureTextEntry={secureTextEntry}
        multiline={multiline}
        value={value}
        onChangeText={onChangeText}
        style={[
          styles.input,
          {
            minHeight: multiline ? 90 : 52,
            borderColor: theme.palette.border,
            backgroundColor: theme.palette.surface,
            color: theme.palette.text,
            textAlignVertical: multiline ? 'top' : 'center',
          },
        ]}
      />
    </View>
  );
}

function Tag({
  label,
  active,
  onPress,
  theme,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  theme: Theme;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        borderWidth: 1,
        marginRight: 8,
        marginBottom: 8,
        borderColor: active ? theme.palette.primary : theme.palette.border,
        backgroundColor: active ? theme.palette.primary + '11' : 'transparent',
      }}>
      <Text
        style={{
          color: active ? theme.palette.primary : theme.palette.text,
          fontWeight: active ? '700' : '500',
        }}>
        {label}
      </Text>
    </Pressable>
  );
}

function Badge({
  label,
  theme,
  tone,
  icon,
}: {
  label: string;
  theme: Theme;
  tone?: 'success' | 'default';
  icon?: React.ReactNode;
}) {
  const background = tone === 'success' ? theme.palette.secondary + '22' : theme.palette.primary + '11';
  const color = tone === 'success' ? theme.palette.secondary : theme.palette.primary;
  return (
    <View
      style={{
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 10,
        backgroundColor: background,
        marginRight: 6,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
      }}>
      {icon}
      <Text style={{color, fontWeight: '600'}}>{label}</Text>
    </View>
  );
}

function Skeleton({
  theme,
  height,
  width,
  style,
}: {
  theme: Theme;
  height: number;
  width?: number | string;
  style?: object;
}) {
  const opacity = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {toValue: 1, duration: 800, useNativeDriver: true}),
        Animated.timing(opacity, {toValue: 0.4, duration: 800, useNativeDriver: true}),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  return (
    <Animated.View
      style={[
        {
          height,
          width: width || '100%',
          borderRadius: 12,
          backgroundColor: theme.palette.skeleton,
          opacity,
        },
        style,
      ]}
    />
  );
}

function SegmentControl({
  theme,
  options,
  selected,
  onSelect,
}: {
  theme: Theme;
  options: string[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: theme.palette.surface,
        padding: 4,
        borderRadius: 12,
        marginBottom: 12,
        borderColor: theme.palette.border,
        borderWidth: 1,
      }}>
      {options.map(option => {
        const isActive = selected === option;
        return (
          <Pressable
            key={option}
            onPress={() => onSelect(option)}
            style={{
              flex: 1,
              backgroundColor: isActive ? theme.palette.primary : 'transparent',
              paddingVertical: 10,
              borderRadius: 8,
              alignItems: 'center',
            }}>
            <Text style={{color: isActive ? '#fff' : theme.palette.text, fontWeight: '700'}}>
              {option}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function IconChip({icon, onPress}: {icon: React.ReactNode; onPress?: () => void}) {
  return (
    <Pressable
      onPress={onPress}
      style={({pressed}) => ({
        backgroundColor: '#E2E8F0',
        padding: 10,
        borderRadius: 12,
        transform: [{scale: pressed ? 0.96 : 1}],
      })}>
      {icon}
    </Pressable>
  );
}

function TabIcon({icon, color}: {icon: string; color: string}) {
  const size = 22;
  switch (icon) {
    case 'home':
      return <HomeIcon color={color} size={size} />;
    case 'doctors':
      return <Stethoscope color={color} size={size} />;
    case 'chat':
      return <MessageCircle color={color} size={size} />;
    case 'records':
      return <FileArchive color={color} size={size} />;
    case 'user':
    default:
      return <UserIcon color={color} size={size} />;
  }
}

function OnboardingIcon({icon, color}: {icon: string; color: string}) {
  const size = 52;
  switch (icon) {
    case 'health':
      return <Stethoscope color={color} size={size} />;
    case 'booking':
      return <CalendarCheck2 color={color} size={size} />;
    case 'meds':
      return <Pill color={color} size={size} />;
    default:
      return <Stethoscope color={color} size={size} />;
  }
}

function Toast({
  message,
  theme,
  opacity,
}: {
  message: string;
  theme: Theme;
  opacity: Animated.Value;
}) {
  if (!message) {
    return null;
  }
  const translateY = opacity.interpolate({
    inputRange: [0, 1],
    outputRange: [12, 0],
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 20,
        right: 20,
        bottom: 24,
        opacity,
        transform: [{translateY}],
      }}>
      <View
        style={{
          backgroundColor: theme.palette.text,
          paddingVertical: 12,
          paddingHorizontal: 14,
          borderRadius: 14,
          alignItems: 'center',
          shadowColor: theme.palette.shadow,
          shadowOpacity: 0.25,
          shadowRadius: 12,
          elevation: 10,
        }}>
        <Text
          style={{
            color: theme.mode === 'light' ? '#F7FAFC' : '#0E1116',
            fontWeight: '700',
          }}>
          {message}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  fill: {
    flex: 1,
  },
  logo: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  onboardingDots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
  onboardingIllustration: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLarge: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doctorImage: {
    width: 72,
    height: 72,
    borderRadius: 16,
  },
  profileImage: {
    width: 90,
    height: 90,
    borderRadius: 20,
  },
  blob: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    opacity: 0.5,
    zIndex: 0,
  },
});

export default App;
