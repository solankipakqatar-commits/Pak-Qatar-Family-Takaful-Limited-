import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  ClipboardList,
  CreditCard,
  Home,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from './components/Pq3dIcons';
import {
  AppNotification,
  AuthScreen,
  ContributionPayment,
  FamilyMember,
  FundHolding,
  LanguageCode,
  MoreSubSection,
  NavTab,
  ProtectionSubTab,
  SupportComplaint,
  FamilyProductCategory,
  TakafulCertificate,
  TakafulClaim,
  TakafulProduct,
} from './types/pqfs';
import {
  DEMO_CERTIFICATES,
  DEMO_CLAIMS,
  DEMO_COMPLAINTS,
  DEMO_CUSTOMER,
  DEMO_FAMILY_MEMBERS,
  DEMO_FUND_HOLDINGS,
  DEMO_NOTIFICATIONS,
  DEMO_PAYMENTS,
  PQFS_VERIFIED_CONTACT,
} from './data/pqfsData';
import {
  ensureLoadingAssetsReady,
  LaunchOpeningScreen,
  NavigationLoadingOverlay,
  PakQatarLogo,
  ReferenceIntroVideoScreen,
  SplashScreen,
} from './components/BrandAssets';
import {
  BiometricSetupView,
  LoginView,
  RegisterView,
  WelcomeView,
} from './components/AuthViews';
import {
  CustomerDashboardView,
  GuestApplySeed,
  GuestHomeSection,
  GuestHomeView,
  ProductApplicationFlow,
  ProductDetailView,
} from './components/HomeAndDiscovery';
import { ProtectionAndInvestmentsView } from './components/ProtectionAndInvestments';
import { PaymentsView } from './components/PaymentsView';
import { ClaimsView } from './components/ClaimsView';
import { FamilyAndElaajView } from './components/FamilyAndElaajView';
import { MoreShariahSupportView } from './components/MoreShariahSupportView';
import {
  AssistantNavigationAction,
  PakQatarAssistant,
} from './components/PakQatarAssistant';
import {
  FloatingNavSection,
  FloatingSectionNav,
} from './components/FloatingSectionNav';
import {
  PQ_EASE,
  PqDirectionalSwap,
  PqDrawer,
  PqModal,
  ScreenTransitionProvider,
  TransitionDirection,
  useScreenTransition,
} from './components/MotionPrimitives';

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  urLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', urLabel: 'ہوم', icon: Home },
  { id: 'protection', label: 'My Protection', urLabel: 'تحفظ', icon: ShieldCheck },
  { id: 'claims', label: 'Claims', urLabel: 'کلیمز', icon: ClipboardList },
  { id: 'payments', label: 'Payments', urLabel: 'ادائیگیاں', icon: CreditCard },
  { id: 'family', label: 'My Family', urLabel: 'خاندان', icon: Users },
  { id: 'more', label: 'More', urLabel: 'مزید', icon: LayoutGrid },
];

interface CustomerRouteSnapshot {
  activeTab: NavTab;
  protectionSubTab: ProtectionSubTab;
  moreSubSection: MoreSubSection;
  familyMode: 'family' | 'elaaj';
  selectedProduct: TakafulProduct | null;
  applyingProduct: TakafulProduct | null;
  activePayTarget: ContributionPayment | null;
  claimSubmitOpen: boolean;
}

function isSameCustomerRoute(a: CustomerRouteSnapshot, b: CustomerRouteSnapshot): boolean {
  return (
    a.activeTab === b.activeTab &&
    a.protectionSubTab === b.protectionSubTab &&
    a.moreSubSection === b.moreSubSection &&
    a.familyMode === b.familyMode &&
    (a.selectedProduct?.id ?? null) === (b.selectedProduct?.id ?? null) &&
    (a.applyingProduct?.id ?? null) === (b.applyingProduct?.id ?? null) &&
    (a.activePayTarget?.id ?? null) === (b.activePayTarget?.id ?? null) &&
    a.claimSubmitOpen === b.claimSubmitOpen
  );
}

function getCustomerRouteLabel(snap?: CustomerRouteSnapshot): string {
  if (!snap) return 'Back to Dashboard';
  if (snap.applyingProduct) return 'Back to Application';
  if (snap.selectedProduct) return `Back to ${snap.selectedProduct.name}`;
  if (snap.activeTab === 'home') return 'Back to Dashboard';
  if (snap.activeTab === 'protection') {
    if (snap.protectionSubTab === 'certificates') return 'Back to Certificates';
    if (snap.protectionSubTab === 'investments') return 'Back to Investments';
    return 'Back to Protection';
  }
  if (snap.activeTab === 'claims') {
    return snap.claimSubmitOpen ? 'Back to Claim Submission' : 'Back to Claims';
  }
  if (snap.activeTab === 'payments') {
    return snap.activePayTarget ? 'Back to Payment Review' : 'Back to Payments';
  }
  if (snap.activeTab === 'family') {
    return snap.familyMode === 'elaaj' ? 'Back to Elaaj Health' : 'Back to My Family';
  }
  if (snap.activeTab === 'more') {
    if (snap.moreSubSection === 'shariah') return 'Back to Shariah Centre';
    if (snap.moreSubSection === 'support') return 'Back to Support';
    if (snap.moreSubSection === 'services') return 'Back to Services Map';
    return 'Back to More';
  }
  return 'Back to Dashboard';
}

function AppContent() {
  const { direction, triggerTransition } = useScreenTransition();
  const [screen, setScreen] = useState<AuthScreen>('intro-video');
  const [guestIntroActive, setGuestIntroActive] = useState(false);
  const [loginIntroActive, setLoginIntroActive] = useState(false);
  const [logoutIntroActive, setLogoutIntroActive] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [maskSensitive, setMaskSensitive] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(true);

  // Centralized 2-second ornamental video loading state (used for auth & launch loading)
  const [navLoading, setNavLoading] = useState(false);
  const transitionTimerRef = useRef<number | null>(null);
  const guestIntroExitTimerRef = useRef<number | null>(null);
  const loginIntroExitTimerRef = useRef<number | null>(null);
  const logoutIntroExitTimerRef = useRef<number | null>(null);
  const transitionInFlightRef = useRef(false);

  // Domain states
  const [wheelCategory, setWheelCategory] = useState<FamilyProductCategory>('all');
  const [selectedProduct, setSelectedProduct] = useState<TakafulProduct | null>(null);
  const [applyingProduct, setApplyingProduct] = useState<TakafulProduct | null>(null);
  const [pendingAppAfterAuth, setPendingAppAfterAuth] = useState<TakafulProduct | null>(null);

  const [protectionSubTab, setProtectionSubTab] = useState<ProtectionSubTab>('explore');
  const [selectedCertModal, setSelectedCertModal] = useState<TakafulCertificate | null>(null);

  const [certificates] = useState<TakafulCertificate[]>(DEMO_CERTIFICATES);
  const [funds, setFunds] = useState<FundHolding[]>(DEMO_FUND_HOLDINGS);
  const [payments, setPayments] = useState<ContributionPayment[]>(DEMO_PAYMENTS);
  const [activePayTarget, setActivePayTarget] = useState<ContributionPayment | null>(null);

  const [claims, setClaims] = useState<TakafulClaim[]>(DEMO_CLAIMS);
  const [claimSubmitOpen, setClaimSubmitOpen] = useState(false);

  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(DEMO_FAMILY_MEMBERS);
  const [familyMode, setFamilyMode] = useState<'family' | 'elaaj'>('family');

  const [moreSubSection, setMoreSubSection] = useState<MoreSubSection>('hub');
  const [complaints, setComplaints] = useState<SupportComplaint[]>(DEMO_COMPLAINTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(DEMO_NOTIFICATIONS);

  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [assistantSessionKey, setAssistantSessionKey] = useState(0);
  const [custHistory, setCustHistory] = useState<CustomerRouteSnapshot[]>([]);
  const [guestSection, setGuestSection] = useState<GuestHomeSection>('overview');
  const [guestApplySeed, setGuestApplySeed] = useState<GuestApplySeed | null>(null);
  const [guestMenuOpen, setGuestMenuOpen] = useState(false);

  useEffect(() => {
    void ensureLoadingAssetsReady();
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      if (guestIntroExitTimerRef.current !== null) {
        window.clearTimeout(guestIntroExitTimerRef.current);
      }
      if (loginIntroExitTimerRef.current !== null) {
        window.clearTimeout(loginIntroExitTimerRef.current);
      }
      if (logoutIntroExitTimerRef.current !== null) {
        window.clearTimeout(logoutIntroExitTimerRef.current);
      }
    };
  }, []);

  const handleGuestIntroComplete = useCallback(() => {
    setIsAuthenticated(false);
    setGuestApplySeed(null);
    setGuestSection('overview');
    setActiveTab('home');
    setScreen('app');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    if (guestIntroExitTimerRef.current !== null) {
      window.clearTimeout(guestIntroExitTimerRef.current);
    }
    guestIntroExitTimerRef.current = window.setTimeout(() => {
      guestIntroExitTimerRef.current = null;
      setGuestIntroActive(false);
    }, 32);
  }, []);

  const handleLoginIntroComplete = useCallback(() => {
    setIsAuthenticated(true);
    setCustHistory([]);
    setLogoutConfirmOpen(false);
    setScreen('app');
    if (pendingAppAfterAuth) {
      setApplyingProduct(pendingAppAfterAuth);
      setSelectedProduct(null);
      setPendingAppAfterAuth(null);
      setActiveTab('protection');
    } else {
      setActiveTab('home');
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    if (loginIntroExitTimerRef.current !== null) {
      window.clearTimeout(loginIntroExitTimerRef.current);
    }
    loginIntroExitTimerRef.current = window.setTimeout(() => {
      loginIntroExitTimerRef.current = null;
      setLoginIntroActive(false);
    }, 32);
  }, [pendingAppAfterAuth]);

  const handleLogoutIntroComplete = useCallback(() => {
    setIsAuthenticated(false);
    setActiveTab('home');
    setScreen('welcome');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    if (logoutIntroExitTimerRef.current !== null) {
      window.clearTimeout(logoutIntroExitTimerRef.current);
    }
    logoutIntroExitTimerRef.current = window.setTimeout(() => {
      logoutIntroExitTimerRef.current = null;
      setLogoutIntroActive(false);
    }, 32);
  }, []);

  const navigateWithLines = useCallback(
    (action: () => void, dir: TransitionDirection = 'forward') => {
      if (transitionInFlightRef.current || transitionTimerRef.current !== null) {
        return;
      }
      triggerTransition(action, { direction: dir, scrollToTop: true });
    },
    [triggerTransition]
  );

  const navigateWithLoader = useCallback((action: () => void) => {
    if (transitionInFlightRef.current || transitionTimerRef.current !== null) {
      return;
    }
    transitionInFlightRef.current = true;
    void ensureLoadingAssetsReady().then(() => {
      if (!transitionInFlightRef.current) return;
      setNavLoading(true);
      transitionTimerRef.current = window.setTimeout(() => {
        transitionTimerRef.current = null;
        transitionInFlightRef.current = false;
        action();
        window.scrollTo({ top: 0, behavior: 'auto' });
        setNavLoading(false);
      }, 2000);
    });
  }, []);

  const getCurrentCustomerSnapshot = (): CustomerRouteSnapshot => ({
    activeTab,
    protectionSubTab,
    moreSubSection,
    familyMode,
    selectedProduct,
    applyingProduct,
    activePayTarget,
    claimSubmitOpen,
  });

  const pushCustomerHistory = () => {
    if (!isAuthenticated) return;
    const snap = getCurrentCustomerSnapshot();
    setCustHistory((prev) => {
      const top = prev[prev.length - 1];
      if (top && isSameCustomerRoute(top, snap)) return prev;
      const next = [...prev, snap];
      return next.length > 16 ? next.slice(next.length - 16) : next;
    });
  };

  const custBackLabel = getCustomerRouteLabel(custHistory[custHistory.length - 1]);

  const handleCustomerBack = () => {
    if (!isAuthenticated) return;
    const prevSnap = custHistory[custHistory.length - 1];
    navigateWithLines(() => {
      setSelectedCertModal(null);
      if (prevSnap) {
        setCustHistory((prev) => prev.slice(0, -1));
        setActiveTab(prevSnap.activeTab);
        setProtectionSubTab(prevSnap.protectionSubTab);
        setMoreSubSection(prevSnap.moreSubSection);
        setFamilyMode(prevSnap.familyMode);
        setSelectedProduct(prevSnap.selectedProduct);
        setApplyingProduct(prevSnap.applyingProduct);
        setActivePayTarget(prevSnap.activePayTarget);
        setClaimSubmitOpen(prevSnap.claimSubmitOpen);
      } else {
        setCustHistory([]);
        setActiveTab('home');
        setProtectionSubTab('explore');
        setMoreSubSection('hub');
        setSelectedProduct(null);
        setApplyingProduct(null);
        setActivePayTarget(null);
        setClaimSubmitOpen(false);
      }
      setScreen('app');
    }, 'back');
  };

  const executeConfirmedLogout = () => {
    if (
      logoutIntroActive ||
      loginIntroActive ||
      guestIntroActive ||
      transitionInFlightRef.current ||
      transitionTimerRef.current !== null
    ) {
      return;
    }
    transitionInFlightRef.current = true;
    const tokenToRevoke = authToken;

    const finalizeLogoutAndPlayIntro = () => {
      setLogoutConfirmOpen(false);
      setIsAuthenticated(false);
      setAuthToken(null);
      setPendingAppAfterAuth(null);
      setSelectedProduct(null);
      setApplyingProduct(null);
      setSelectedCertModal(null);
      setActivePayTarget(null);
      setClaimSubmitOpen(false);
      setMoreSubSection('hub');
      setFamilyMode('family');
      setCustHistory([]);
      setMaskSensitive(false);
      setAssistantSessionKey((k) => k + 1);
      setActiveTab('home');
      setScreen('welcome');
      void ensureLoadingAssetsReady().then(() => {
        transitionInFlightRef.current = false;
        setLogoutIntroActive(true);
      });
    };

    if (tokenToRevoke) {
      void fetch('/api/auth/demo-session', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenToRevoke}` },
      })
        .then((res) => {
          if (res.ok || res.status === 401 || res.status === 403 || res.status === 404) {
            finalizeLogoutAndPlayIntro();
            return;
          }
          throw new Error('LOGOUT_FAILED');
        })
        .catch((err: unknown) => {
          if (err instanceof Error && err.message === 'LOGOUT_FAILED') {
            transitionInFlightRef.current = false;
            setLogoutConfirmOpen(false);
            return;
          }
          finalizeLogoutAndPlayIntro();
        });
    } else {
      finalizeLogoutAndPlayIntro();
    }
  };

  const handleOpenProduct = (product: TakafulProduct) => {
    if (isAuthenticated) pushCustomerHistory();
    navigateWithLines(() => {
      setSelectedProduct(product);
      setApplyingProduct(null);
    }, 'forward');
  };

  const handleGuestStartApplication = (
    product: TakafulProduct,
    seed?: Omit<GuestApplySeed, 'product'>
  ) => {
    navigateWithLines(() => {
      setGuestApplySeed({ product, ...seed });
      setSelectedProduct(null);
      setApplyingProduct(null);
      setActiveTab('home');
      setGuestSection('apply');
    }, 'forward');
  };

  const handleHandoffToRegister = (product: TakafulProduct) => {
    navigateWithLines(() => {
      setPendingAppAfterAuth(product);
      setScreen('register');
    }, 'forward');
  };

  const handleApplyNow = (product: TakafulProduct) => {
    if (!isAuthenticated) {
      handleGuestStartApplication(product);
      return;
    }
    pushCustomerHistory();
    navigateWithLines(() => {
      setApplyingProduct(product);
      setSelectedProduct(null);
    }, 'forward');
  };

  const completeAuthIntoApp = () => {
    if (
      loginIntroActive ||
      logoutIntroActive ||
      guestIntroActive ||
      transitionInFlightRef.current ||
      transitionTimerRef.current !== null
    ) {
      return;
    }
    transitionInFlightRef.current = true;

    void fetch('/api/auth/demo-session', { method: 'POST' })
      .then((res) => {
        if (res.ok) {
          return res.json() as Promise<{ token?: string }>;
        }
        if (res.status === 401 || res.status === 403) {
          throw new Error('AUTH_REJECTED');
        }
        return null;
      })
      .then((data) => {
        if (data?.token) {
          setAuthToken(data.token);
        }
        return ensureLoadingAssetsReady();
      })
      .then(() => {
        transitionInFlightRef.current = false;
        setLoginIntroActive(true);
      })
      .catch((err: unknown) => {
        transitionInFlightRef.current = false;
        if (err instanceof Error && err.message === 'AUTH_REJECTED') {
          return;
        }
        // Fallback safely if server session route is offline
        void ensureLoadingAssetsReady().then(() => {
          setLoginIntroActive(true);
        });
      });
  };

  const handleAssistantNavigation = (action: AssistantNavigationAction) => {
    if (action === 'none') return;
    if (isAuthenticated && action !== 'login') {
      pushCustomerHistory();
    }
    navigateWithLines(() => {
      setSelectedProduct(null);
      setApplyingProduct(null);

      switch (action) {
        case 'login':
          setScreen('login');
          break;
        case 'family-plans':
          setWheelCategory('all');
          if (!isAuthenticated) {
            setGuestSection('products');
            setActiveTab('home');
          } else {
            setProtectionSubTab('explore');
            setActiveTab('protection');
          }
          setScreen('app');
          break;
        case 'calculator':
          if (!isAuthenticated) {
            setGuestSection('calculator');
            setActiveTab('home');
          } else {
            setProtectionSubTab('explore');
            setActiveTab('protection');
          }
          setScreen('app');
          break;
        case 'shariah':
          setActiveTab('more');
          setMoreSubSection('shariah');
          setScreen('app');
          break;
        case 'certificates':
          setProtectionSubTab('certificates');
          setActiveTab('protection');
          setScreen('app');
          break;
        case 'payments':
          setActivePayTarget(null);
          setActiveTab('payments');
          setScreen('app');
          break;
        case 'claims':
          setClaimSubmitOpen(false);
          setActiveTab('claims');
          setScreen('app');
          break;
        case 'elaaj':
          setFamilyMode('elaaj');
          setActiveTab('family');
          setScreen('app');
          break;
        case 'support':
          if (!isAuthenticated) {
            setGuestSection('contact');
            setActiveTab('home');
          } else {
            setActiveTab('more');
            setMoreSubSection('support');
          }
          setScreen('app');
          break;
      }
    }, 'forward');
  };

  const handlePaymentCompleted = (paymentId: string, method: string, newRef: string) => {
    setPayments((prev) =>
      prev.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              status: 'Settled',
              paidDate: '26 Nov 2026',
              paymentMethod: method,
              referenceNumber: newRef,
            }
          : p
      )
    );
  };

  const handleUpdateFamilyMember = (id: string, sharePercent: number) => {
    setFamilyMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, sharePercent } : m))
    );
  };

  const handleTabSelect = (tab: NavTab) => {
    if (
      screen === 'app' &&
      tab === activeTab &&
      !selectedProduct &&
      !applyingProduct &&
      (tab !== 'home' || isAuthenticated || guestSection === 'overview') &&
      (tab !== 'more' || moreSubSection === 'hub') &&
      (tab !== 'payments' || !activePayTarget) &&
      (tab !== 'claims' || !claimSubmitOpen)
    ) {
      return;
    }
    const prevIdx = NAV_ITEMS.findIndex((item) => item.id === activeTab);
    const nextIdx = NAV_ITEMS.findIndex((item) => item.id === tab);
    const navDir: TransitionDirection =
      tab === activeTab ? 'back' : nextIdx >= prevIdx ? 'forward' : 'back';

    if (isAuthenticated) {
      if (tab === 'home') {
        setCustHistory([]);
      } else {
        pushCustomerHistory();
      }
    }

    navigateWithLines(() => {
      setActiveTab(tab);
      setSelectedProduct(null);
      setApplyingProduct(null);
      if (tab === 'home' && !isAuthenticated) setGuestSection('overview');
      if (tab !== 'more') setMoreSubSection('hub');
      if (tab !== 'payments') setActivePayTarget(null);
      if (tab !== 'claims') setClaimSubmitOpen(false);
    }, navDir);
  };

  const openShariahFromAnywhere = () => {
    if (
      screen === 'app' &&
      activeTab === 'more' &&
      moreSubSection === 'shariah' &&
      !selectedProduct &&
      !applyingProduct
    ) {
      return;
    }
    if (isAuthenticated) pushCustomerHistory();
    navigateWithLines(() => {
      setSelectedProduct(null);
      setApplyingProduct(null);
      setActiveTab('more');
      setMoreSubSection('shariah');
    }, 'forward');
  };

  const openSupportFromAnywhere = () => {
    if (
      screen === 'app' &&
      activeTab === 'more' &&
      moreSubSection === 'support' &&
      !selectedProduct &&
      !applyingProduct
    ) {
      return;
    }
    if (isAuthenticated) pushCustomerHistory();
    navigateWithLines(() => {
      setSelectedProduct(null);
      setApplyingProduct(null);
      setActiveTab('more');
      setMoreSubSection('support');
    }, 'forward');
  };

  const renderScreen = () => {
    if (screen === 'intro-video') {
      return (
        <ReferenceIntroVideoScreen
          onNext={() => navigateWithLines(() => setScreen('welcome'), 'forward')}
        />
      );
    }

    if (screen === 'splash') {
      return <LaunchOpeningScreen onComplete={() => setScreen('welcome')} />;
    }

    if (screen === 'welcome') {
      return (
        <WelcomeView
          language={language}
          onLanguageChange={setLanguage}
          onExploreGuest={() => {
            if (
              guestIntroActive ||
              loginIntroActive ||
              logoutIntroActive ||
              transitionInFlightRef.current ||
              transitionTimerRef.current !== null
            ) {
              return;
            }
            setGuestIntroActive(true);
          }}
          onGoLogin={() => navigateWithLines(() => setScreen('login'), 'forward')}
          onGoRegister={() =>
            navigateWithLines(() => {
              setPendingAppAfterAuth(null);
              setScreen('register');
            }, 'forward')
          }
          onOpenContact={() => setContactModalOpen(true)}
        />
      );
    }

    if (screen === 'login') {
      return (
        <LoginView
          biometricEnabled={biometricEnabled}
          onBack={() => navigateWithLines(() => setScreen('welcome'), 'back')}
          onLoginSuccess={completeAuthIntoApp}
          onGoRegister={() => navigateWithLines(() => setScreen('register'), 'forward')}
          onOpenContact={() => setContactModalOpen(true)}
        />
      );
    }

    if (screen === 'register') {
      return (
        <RegisterView
          pendingApplicationProductName={pendingAppAfterAuth?.name ?? null}
          onBack={() =>
            navigateWithLines(() => {
              if (pendingAppAfterAuth) {
                setScreen('app');
              } else {
                setScreen('welcome');
              }
            }, 'back')
          }
          onCompleteToBiometric={() =>
            navigateWithLines(() => setScreen('biometric'), 'forward')
          }
        />
      );
    }

    if (screen === 'biometric') {
      return (
        <BiometricSetupView
          onEnable={() => {
            setBiometricEnabled(true);
            completeAuthIntoApp();
          }}
          onSkip={() => {
            setBiometricEnabled(false);
            completeAuthIntoApp();
          }}
        />
      );
    }

    // Main Application Shell (Responsive Mobile-First + Full Desktop Sidebar Layout)
    return (
      <div className="min-h-screen pq-fractal-atmosphere text-[#1E2022] flex flex-col lg:flex-row">
        {/* Desktop Navigation Rail */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 pq-glass-chrome border-r border-white/75 px-4 py-6 justify-between sticky top-0 h-screen z-20">
          <div>
            <div className="px-2 py-1 flex justify-start">
              <PakQatarLogo variant="medium" />
            </div>

            <div className="mt-5 px-3 py-2.5 rounded-2xl pq-glass-emerald text-xs">
              {isAuthenticated ? (
                <div className="space-y-2.5">
                  <div>
                    <div className="font-semibold text-[#007A48]">Customer Mode (Demo)</div>
                    <div className="font-bold text-[#1E2022] mt-0.5">{DEMO_CUSTOMER.fullName}</div>
                    <div className="text-[11px] text-[#5C6066]">{DEMO_CUSTOMER.customerId}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLogoutConfirmOpen(true)}
                    className="w-full min-h-[36px] px-3 rounded-xl bg-white/80 hover:bg-[#F9EBED] border border-[#A32035]/25 hover:border-[#A32035]/60 text-[#A32035] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-[#A32035]">Guest Discovery</div>
                    <div className="text-[11px] text-[#5C6066]">Browse Takaful Plans</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateWithLines(() => setScreen('login'), 'forward')}
                    className="min-h-[34px] px-2.5 rounded-lg bg-[#A32035] hover:opacity-95 text-white text-[11px] font-medium whitespace-nowrap shadow-xs transition-opacity"
                  >
                    Login
                  </button>
                </div>
              )}
            </div>

            <nav className="mt-6 space-y-1" aria-label="Primary Navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabSelect(item.id)}
                    className={`relative w-full min-h-[44px] px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-3 transition-colors ${
                      isActive
                        ? 'text-white'
                        : 'text-[#1E2022] hover:bg-white/60 hover:text-[#007A48]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="desktop-nav-active-glass"
                        transition={{ duration: 0.28, ease: PQ_EASE }}
                        className="absolute inset-0 rounded-xl pq-glass-burgundy pointer-events-none"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="relative z-10 w-4 h-4 shrink-0" />
                    <span className="relative z-10 whitespace-nowrap">
                      {language === 'ur' ? item.urLabel : item.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="px-2 space-y-2 text-[11px] text-[#5C6066]">
            <button
              type="button"
              onClick={() => setContactModalOpen(true)}
              className="w-full min-h-[40px] px-3 rounded-xl pq-glass-panel text-xs font-medium text-[#1E2022] hover:border-[#A32035]/50 flex items-center justify-center gap-2 transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#A32035]" />
              <span>PQFTL Helpline</span>
            </button>
            <div className="text-center">Demo Build · Illustrative Data</div>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Compact Mobile Top App Bar (56px) */}
          <header className="lg:hidden sticky top-0 z-30 h-[56px] px-4 pq-glass-chrome border-b-2 border-[#F5B335]/55 flex items-center justify-between">
            {!isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => navigateWithLines(() => setScreen('login'), 'forward')}
                  className="min-h-[36px] px-2.5 rounded-lg bg-white/70 border border-[#A32035]/70 text-[#A32035] text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap hover:bg-white transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Login</span>
                </button>
                <PakQatarLogo variant="compact" />
                <button
                  type="button"
                  onClick={() => setGuestMenuOpen(true)}
                  aria-label="Open menu"
                  className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-end text-[#A32035]"
                >
                  <Menu className="w-5 h-5" />
                </button>
              </>
            ) : (
              <>
                <PakQatarLogo variant="compact" />
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={openSupportFromAnywhere}
                    aria-label="Customer Support"
                    className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center text-[#5C6066] hover:text-[#A32035] hover:bg-white/60 transition-colors"
                  >
                    <PhoneCall className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLogoutConfirmOpen(true)}
                    aria-label="Logout"
                    className="min-h-[36px] px-2.5 rounded-xl bg-white/80 hover:bg-[#F9EBED] border border-[#A32035]/30 text-[#A32035] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5 shrink-0" />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            )}
          </header>

          {/* Scrollable Content Viewport */}
          <main
            className={`flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 ${
              !isAuthenticated ? 'lg:pb-28' : 'lg:pb-10'
            } overflow-x-clip`}
          >
            <PqDirectionalSwap
              swapKey={`${activeTab}-${selectedProduct?.id ?? ''}-${applyingProduct?.id ?? ''}-${moreSubSection}-${guestSection}-${protectionSubTab}-${familyMode}`}
              direction={direction}
            >
              {applyingProduct ? (
                <ProductApplicationFlow
                  product={applyingProduct}
                  isAuthenticated={isAuthenticated}
                  onBack={() =>
                    isAuthenticated
                      ? handleCustomerBack()
                      : navigateWithLines(() => setApplyingProduct(null), 'back')
                  }
                  onSubmitted={() => {}}
                />
              ) : selectedProduct ? (
                <ProductDetailView
                  product={selectedProduct}
                  onBack={() =>
                    isAuthenticated
                      ? handleCustomerBack()
                      : navigateWithLines(() => setSelectedProduct(null), 'back')
                  }
                  onApplyNow={handleApplyNow}
                  onOpenShariah={openShariahFromAnywhere}
                />
              ) : (
                <>
                  {activeTab === 'home' &&
                    (!isAuthenticated ? (
                      <GuestHomeView
                        language={language}
                        guestSection={guestSection}
                        onGuestSectionChange={(section) => {
                          if (section === guestSection) return;
                          navigateWithLines(
                            () => setGuestSection(section),
                            section === 'overview' ? 'back' : 'forward'
                          );
                        }}
                        wheelCategory={wheelCategory}
                        onWheelCategoryChange={setWheelCategory}
                        onSelectProduct={handleOpenProduct}
                        onOpenShariah={openShariahFromAnywhere}
                        onStartApplication={handleGuestStartApplication}
                        onHandoffToRegister={handleHandoffToRegister}
                        guestApplySeed={guestApplySeed}
                        onBackToWelcome={() =>
                          navigateWithLines(() => setScreen('welcome'), 'back')
                        }
                      />
                    ) : (
                      <CustomerDashboardView
                        language={language}
                        maskSensitive={maskSensitive}
                        certificates={certificates}
                        payments={payments}
                        claims={claims}
                        notifications={notifications}
                        onMarkAllRead={() =>
                          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
                        }
                        onNavigateTab={(tab) => {
                          if (tab === 'protection') {
                            pushCustomerHistory();
                            navigateWithLines(() => {
                              setProtectionSubTab('explore');
                              setSelectedProduct(null);
                              setApplyingProduct(null);
                              setActiveTab('protection');
                            }, 'forward');
                            return;
                          }
                          handleTabSelect(tab);
                        }}
                        onOpenCertificatesList={() => {
                          pushCustomerHistory();
                          navigateWithLines(() => {
                            setProtectionSubTab('certificates');
                            setSelectedProduct(null);
                            setApplyingProduct(null);
                            setActiveTab('protection');
                          }, 'forward');
                        }}
                        onOpenInvestments={() => {
                          pushCustomerHistory();
                          navigateWithLines(() => {
                            setProtectionSubTab('investments');
                            setSelectedProduct(null);
                            setApplyingProduct(null);
                            setActiveTab('protection');
                          }, 'forward');
                        }}
                        onOpenSupport={openSupportFromAnywhere}
                        onPayDue={(pay) => {
                          pushCustomerHistory();
                          navigateWithLines(() => {
                            setActivePayTarget(pay);
                            setActiveTab('payments');
                          }, 'forward');
                        }}
                        onOpenCertificate={(cert) => {
                          pushCustomerHistory();
                          navigateWithLines(() => {
                            setActiveTab('protection');
                            setProtectionSubTab('certificates');
                            setSelectedCertModal(cert);
                          }, 'forward');
                        }}
                        onOpenElaajCard={() => {
                          pushCustomerHistory();
                          navigateWithLines(() => {
                            setFamilyMode('elaaj');
                            setActiveTab('family');
                          }, 'forward');
                        }}
                      />
                    ))}

                  {activeTab === 'protection' && (
                    <ProtectionAndInvestmentsView
                      isAuthenticated={isAuthenticated}
                      maskSensitive={maskSensitive}
                      subTab={protectionSubTab}
                      onSubTabChange={(nextTab) => {
                        if (nextTab === protectionSubTab) return;
                        if (isAuthenticated) pushCustomerHistory();
                        const order: ProtectionSubTab[] = ['explore', 'certificates', 'investments'];
                        const nextDir =
                          order.indexOf(nextTab) >= order.indexOf(protectionSubTab)
                            ? 'forward'
                            : 'back';
                        navigateWithLines(() => setProtectionSubTab(nextTab), nextDir);
                      }}
                      wheelCategory={wheelCategory}
                      onWheelCategoryChange={setWheelCategory}
                      onSelectProduct={handleOpenProduct}
                      certificates={certificates}
                      funds={funds}
                      onUpdateFunds={setFunds}
                      onRequireLogin={() =>
                        navigateWithLines(() => setScreen('login'), 'forward')
                      }
                      selectedCertModal={selectedCertModal}
                      onSelectCertModal={setSelectedCertModal}
                      onBack={isAuthenticated ? handleCustomerBack : undefined}
                      backLabel={custBackLabel}
                    />
                  )}

                  {activeTab === 'claims' && (
                    <ClaimsView
                      isAuthenticated={isAuthenticated}
                      maskSensitive={maskSensitive}
                      certificates={certificates}
                      claims={claims}
                      startSubmitOpen={claimSubmitOpen}
                      onSetStartSubmitOpen={(open) => {
                        if (open === claimSubmitOpen) return;
                        navigateWithLines(
                          () => setClaimSubmitOpen(open),
                          open ? 'forward' : 'back'
                        );
                      }}
                      onClaimSubmitted={(newClaim) => setClaims((prev) => [newClaim, ...prev])}
                      onRequireLogin={() =>
                        navigateWithLines(() => setScreen('login'), 'forward')
                      }
                      onOpenSupport={openSupportFromAnywhere}
                      onBack={isAuthenticated ? handleCustomerBack : undefined}
                      backLabel={custBackLabel}
                    />
                  )}

                  {activeTab === 'payments' && (
                    <PaymentsView
                      isAuthenticated={isAuthenticated}
                      maskSensitive={maskSensitive}
                      payments={payments}
                      activePayTarget={activePayTarget}
                      onSelectPayTarget={(target) => {
                        if ((target?.id ?? null) === (activePayTarget?.id ?? null)) return;
                        navigateWithLines(
                          () => setActivePayTarget(target),
                          target ? 'forward' : 'back'
                        );
                      }}
                      onPaymentCompleted={handlePaymentCompleted}
                      onRequireLogin={() =>
                        navigateWithLines(() => setScreen('login'), 'forward')
                      }
                      onBack={isAuthenticated ? handleCustomerBack : undefined}
                      backLabel={custBackLabel}
                    />
                  )}

                  {activeTab === 'family' && (
                    <FamilyAndElaajView
                      key={familyMode}
                      isAuthenticated={isAuthenticated}
                      initialMode={familyMode}
                      mode={familyMode}
                      onModeChange={(nextMode) => {
                        if (nextMode === familyMode) return;
                        if (isAuthenticated) pushCustomerHistory();
                        navigateWithLines(
                          () => setFamilyMode(nextMode),
                          nextMode === 'elaaj' ? 'forward' : 'back'
                        );
                      }}
                      familyMembers={familyMembers}
                      onUpdateFamilyMember={handleUpdateFamilyMember}
                      onRequireLogin={() =>
                        navigateWithLines(() => setScreen('login'), 'forward')
                      }
                      onGoToClaims={() => {
                        pushCustomerHistory();
                        navigateWithLines(() => {
                          setClaimSubmitOpen(true);
                          setActiveTab('claims');
                        }, 'forward');
                      }}
                      onBack={isAuthenticated ? handleCustomerBack : undefined}
                      backLabel={custBackLabel}
                    />
                  )}

                  {activeTab === 'more' && (
                    <MoreShariahSupportView
                      isAuthenticated={isAuthenticated}
                      subSection={moreSubSection}
                      onSubSectionChange={(nextSub) => {
                        if (nextSub === moreSubSection) return;
                        if (isAuthenticated) pushCustomerHistory();
                        navigateWithLines(
                          () => setMoreSubSection(nextSub),
                          nextSub === 'hub' ? 'back' : 'forward'
                        );
                      }}
                      language={language}
                      onLanguageChange={setLanguage}
                      maskSensitive={maskSensitive}
                      onToggleMask={() => setMaskSensitive((m) => !m)}
                      biometricEnabled={biometricEnabled}
                      onToggleBiometric={() => setBiometricEnabled((b) => !b)}
                      complaints={complaints}
                      onAddComplaint={(c) => setComplaints((prev) => [c, ...prev])}
                      onReplaySplash={() => navigateWithLoader(() => setScreen('splash'))}
                      onLogoutOrLogin={() => {
                        if (isAuthenticated) {
                          setLogoutConfirmOpen(true);
                        } else {
                          navigateWithLines(() => setScreen('login'), 'forward');
                        }
                      }}
                      onBack={isAuthenticated ? handleCustomerBack : undefined}
                      backLabel={custBackLabel}
                    />
                  )}
                </>
              )}
            </PqDirectionalSwap>
          </main>
        </div>

        {/* Responsive Floating Glass Navigation (Guest: Home, Calculator, FAQs, Contacts) & Customer 6-Tab Mobile Bar */}
        {!isAuthenticated ? (
          <FloatingSectionNav
            activeSection={
              !selectedProduct && !applyingProduct && activeTab === 'home'
                ? guestSection === 'overview'
                  ? 'home'
                  : guestSection === 'calculator'
                  ? 'calculator'
                  : guestSection === 'faqs'
                  ? 'faqs'
                  : guestSection === 'contact'
                  ? 'contact'
                  : null
                : null
            }
            language={language}
            onSelectSection={(section: FloatingNavSection) => {
              const targetGuestSection: GuestHomeSection =
                section === 'home' ? 'overview' : section;
              if (
                activeTab === 'home' &&
                guestSection === targetGuestSection &&
                !selectedProduct &&
                !applyingProduct
              ) {
                if (typeof window !== 'undefined') {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
                return;
              }
              navigateWithLines(() => {
                setSelectedProduct(null);
                setApplyingProduct(null);
                setGuestSection(targetGuestSection);
                setActiveTab('home');
              }, section === 'home' ? 'back' : 'forward');
            }}
          />
        ) : (
          <nav
            aria-label="Mobile Bottom Navigation"
            className="lg:hidden fixed bottom-0 left-0 right-0 z-40 pq-glass-chrome border-t-2 border-[#F5B335]/65 pb-safe"
          >
            <div className="grid grid-cols-6 items-center h-[60px]">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabSelect(item.id)}
                    className={`relative h-full flex flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
                      isActive ? 'text-[#A32035]' : 'text-[#5C6066]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="mobile-cust-nav-active"
                        transition={{ duration: 0.24, ease: PQ_EASE }}
                        className="absolute top-0 inset-x-2.5 h-[3px] rounded-b-full bg-gradient-to-r from-[#A32035] via-[#F5B335] to-[#A32035]"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="w-[19px] h-[19px]" />
                    <span className="text-[10px] font-medium leading-tight truncate max-w-full">
                      {language === 'ur' ? item.urLabel : item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}

        {/* Guest Hamburger Drawer (Screen 2 top-right menu) */}
        <PqDrawer
          open={guestMenuOpen}
          onClose={() => setGuestMenuOpen(false)}
          ariaLabel="Guest Menu"
        >
          <div className="w-72 max-w-[85vw] pq-glass-modal pq-fractal-facets rounded-l-3xl border-y-0 border-r-0 h-full p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-black/10">
                <PakQatarLogo variant="compact" />
                <button
                  type="button"
                  onClick={() => setGuestMenuOpen(false)}
                  aria-label="Close menu"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#5C6066]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4 space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setGuestMenuOpen(false);
                    navigateWithLines(() => {
                      setSelectedProduct(null);
                      setApplyingProduct(null);
                      setGuestSection('products');
                      setActiveTab('home');
                    }, 'forward');
                  }}
                  className="w-full min-h-[44px] px-3 rounded-xl hover:bg-[#EAF3EE] text-left text-sm font-medium text-[#1E2022] flex items-center gap-3"
                >
                  <Sparkles className="w-4 h-4 text-[#007A48]" />
                  <span>Family Takaful Products</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGuestMenuOpen(false);
                    openShariahFromAnywhere();
                  }}
                  className="w-full min-h-[44px] px-3 rounded-xl hover:bg-[#EAF3EE] text-left text-sm font-medium text-[#1E2022] flex items-center gap-3"
                >
                  <ShieldCheck className="w-4 h-4 text-[#007A48]" />
                  <span>Shariah Transparency</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGuestMenuOpen(false);
                    navigateWithLines(() => {
                      setSelectedProduct(null);
                      setApplyingProduct(null);
                      setGuestSection('contact');
                      setActiveTab('home');
                    }, 'forward');
                  }}
                  className="w-full min-h-[44px] px-3 rounded-xl hover:bg-[#EAF3EE] text-left text-sm font-medium text-[#1E2022] flex items-center gap-3"
                >
                  <PhoneCall className="w-4 h-4 text-[#A32035]" />
                  <span>Branches &amp; Support</span>
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => {
                  setGuestMenuOpen(false);
                  navigateWithLines(() => setScreen('login'), 'forward');
                }}
                className="w-full min-h-[44px] rounded-full bg-[#A32035] text-white text-sm font-semibold"
              >
                Customer Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setGuestMenuOpen(false);
                  navigateWithLines(() => setScreen('register'), 'forward');
                }}
                className="w-full min-h-[44px] rounded-full border border-[#A32035] text-[#A32035] text-sm font-semibold"
              >
                New Customer? Register
              </button>
            </div>
          </div>
        </PqDrawer>
      </div>
    );
  };

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          initial={
            screen === 'intro-video' ||
            screen === 'splash' ||
            guestIntroActive ||
            loginIntroActive ||
            logoutIntroActive
              ? false
              : {
                  opacity: 0,
                  x: direction === 'forward' ? 18 : -18,
                  scale: 0.986,
                  filter: 'blur(4px)',
                }
          }
          animate={
            screen === 'intro-video' || screen === 'splash'
              ? { opacity: 1 }
              : { opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }
          }
          exit={
            guestIntroActive || loginIntroActive || logoutIntroActive
              ? { opacity: 0, transition: { duration: 0 } }
              : screen === 'intro-video' || screen === 'splash'
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  x: direction === 'forward' ? -14 : 14,
                  scale: 0.99,
                  filter: 'blur(3px)',
                }
          }
          transition={{ duration: 0.28, ease: PQ_EASE }}
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>

      <PqModal
        open={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        ariaLabel="Contact and Support"
      >
        <div className="pq-glass-modal pq-fractal-facets rounded-3xl max-w-md w-full p-6">
          <div className="text-xs font-semibold text-[#007A48]">
            Pak-Qatar Family Takaful Limited (PQFTL)
          </div>
          <h2 className="mt-1 text-lg font-bold text-[#1E2022]">Contact & Support</h2>
          <div className="mt-4 p-4 rounded-2xl pq-glass-inset border border-white/80 space-y-2.5 text-xs text-[#5C6066]">
            <div>
              <span className="font-semibold text-[#1E2022]">UAN Helpline: </span>
              {PQFS_VERIFIED_CONTACT.uan}
            </div>
            <div>
              <span className="font-semibold text-[#1E2022]">Email: </span>
              {PQFS_VERIFIED_CONTACT.email}
            </div>
            <div>
              <span className="font-semibold text-[#1E2022]">Website: </span>
              {PQFS_VERIFIED_CONTACT.website}
            </div>
            <div>
              <span className="font-semibold text-[#1E2022]">Head Office: </span>
              {PQFS_VERIFIED_CONTACT.headOffice}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setContactModalOpen(false)}
            className="mt-5 w-full min-h-[44px] rounded-xl bg-[#A32035] hover:opacity-95 text-white text-xs font-medium shadow-xs transition-opacity"
          >
            Close
          </button>
        </div>
      </PqModal>

      <PqModal
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        ariaLabel="Confirm Logout"
      >
        <div className="pq-glass-modal pq-fractal-facets rounded-3xl max-w-sm w-full p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F9EBED] border border-[#A32035]/20 flex items-center justify-center shrink-0">
              <LogOut className="w-5 h-5 text-[#A32035]" />
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#007A48]">
                Customer Session
              </div>
              <h2 className="text-lg font-bold text-[#1E2022]">Log Out</h2>
            </div>
          </div>

          <p className="mt-4 text-sm text-[#1E2022] leading-relaxed">
            Are you sure you want to log out?
          </p>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setLogoutConfirmOpen(false)}
              className="min-h-[44px] px-4 rounded-xl pq-glass-panel border border-black/15 text-xs sm:text-sm font-semibold text-[#1E2022] hover:border-[#007A48] hover:text-[#007A48] transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={executeConfirmedLogout}
              className="min-h-[44px] px-4 rounded-xl bg-[#A32035] hover:opacity-95 text-white text-xs sm:text-sm font-semibold shadow-sm transition-opacity"
            >
              Confirm Logout
            </button>
          </div>
        </div>
      </PqModal>

      <PakQatarAssistant
        key={assistantSessionKey}
        visible={
          screen === 'app' &&
          !guestIntroActive &&
          !loginIntroActive &&
          !logoutIntroActive &&
          !navLoading
        }
        hasBottomNav={screen === 'app'}
        isAuthenticated={isAuthenticated}
        authToken={authToken}
        appLanguage={language}
        certificates={certificates}
        payments={payments}
        claims={claims}
        onNavigateAction={handleAssistantNavigation}
      />
      <AnimatePresence>
        {guestIntroActive && (
          <SplashScreen key="pqfs-guest-intro" onComplete={handleGuestIntroComplete} />
        )}
        {loginIntroActive && (
          <motion.div
            key="pqfs-login-opening"
            initial={false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: PQ_EASE }}
            className="fixed inset-0 z-50"
          >
            <LaunchOpeningScreen onComplete={handleLoginIntroComplete} />
          </motion.div>
        )}
        {logoutIntroActive && (
          <motion.div
            key="pqfs-logout-opening"
            initial={false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: PQ_EASE }}
            className="fixed inset-0 z-50"
          >
            <LaunchOpeningScreen onComplete={handleLogoutIntroComplete} />
          </motion.div>
        )}
      </AnimatePresence>
      <NavigationLoadingOverlay visible={navLoading} />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ScreenTransitionProvider>
        <AppContent />
      </ScreenTransitionProvider>
    </MotionConfig>
  );
}
