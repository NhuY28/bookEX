import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { t, useLocale } from "../locales";
import { Logo } from "../components/Logo";
import React, { useState } from "react";
import {
  ArrowRight,
  Search,
  Sparkles,
  BookCopy,
  Clock,
  Bookmark,
  CheckCircle,
  HelpCircle,
  LogIn,
  UserPlus,
  Compass,
  GraduationCap,
} from "lucide-react";
import { AuthModal } from "../components/AuthModal";

export const LandingPage: React.FC = () => {
  useLocale();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<"login" | "register">(
    "login",
  );

  const openAuth = (mode: "login" | "register") => {
    setAuthInitialMode(mode);
    setAuthModalOpen(true);
  };

  const userFeatures = [
    {
      icon: Search,
      title: t("LandingPage.findBooksQuickly"),
      desc: t("LandingPage.searchThousandsOfBooksByTitleAuthorSubjectOr"),
    },
    {
      icon: BookCopy,
      title: t("LandingPage.aRichCollection"),
      desc: t("LandingPage.exploreTextbooksResearchMaterialsSkillDevelopmentBooksAndSelected"),
    },
    {
      icon: Bookmark,
      title: t("LandingPage.reserveBooksOnline"),
      desc: t("LandingPage.requestTheBookYouNeedBeforeVisitingTheLibrary"),
    },
    {
      icon: Clock,
      title: t("LandingPage.manageDueDatesEasily"),
      desc: t("LandingPage.trackYourBorrowedBooksAndReturnDatesRightFrom"),
    },
    {
      icon: GraduationCap,
      title: t("LandingPage.supportingYourStudies"),
      desc: t("LandingPage.supportEffectiveLearningAndResearchForStudentsLecturersAnd"),
    },
    {
      icon: Sparkles,
      title: t("LandingPage.aSmoothExperience"),
      desc: t("LandingPage.aModernSimpleAndFriendlyInterfaceThatWorksOn"),
    },
  ];

  const userSteps = [
    {
      number: "01",
      title: t("LandingPage.signInOrSignUp"),
      desc: t("LandingPage.createAFreeReaderAccountInMomentsToStart"),
    },
    {
      number: "02",
      title: t("LandingPage.findABookRequestALoan"),
      desc: t("LandingPage.chooseABookFromTheCatalogAndSubmitA"),
    },
    {
      number: "03",
      title: t("LandingPage.collectBooksDiscoverKnowledge"),
      desc: t("LandingPage.collectYourBooksAtTheLibraryCounterAndExplore"),
    },
  ];

  const readerFaqs = [
    {
      q: t("LandingPage.isItFreeToCreateAReaderAccount"),
      a: t("LandingPage.yesItIsCompletelyFreeStudentsLecturersAndReaders"),
    },
    {
      q: t("LandingPage.howLongCanIBorrowABook"),
      a: t("LandingPage.theLoanPeriodIsUsually7To30Days"),
    },
    {
      q: t("LandingPage.howCanICheckWhetherTheBookINeed"),
      a: t("LandingPage.theSystemShowsTheNumberOfAvailableCopiesOf"),
    },
    {
      q: t("LandingPage.whereCanITrackTheBooksIAmBorrowing"),
      a: t("LandingPage.afterSigningInOpenLoanHistoryToSeeEach"),
    },
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col font-sans selection:bg-primary selection:text-ink">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-canvas/90 backdrop-blur-md border-b border-hairline transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo size={32} />
            <div className="flex flex-col">
              <span className="hidden sm:flex font-bold text-sm tracking-tight text-ink items-center gap-1.5">{t("Logo.digitalLibrary")}</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-ink-mute">
            <a href="#features" className="hover:text-ink transition-colors">{t("LandingPage.features")}</a>
            <a href="#steps" className="hover:text-ink transition-colors">{t("LandingPage.howToBorrow")}</a>
            <a href="#stats" className="hover:text-ink transition-colors">{t("LandingPage.resources")}</a>
            <a href="#faq" className="hover:text-ink transition-colors">{t("LandingPage.faq")}</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <LanguageSwitcher />
            <button
              onClick={() => openAuth("login")}
              className="px-1.5 sm:px-3.5 py-1.5 text-xs font-medium text-ink hover:text-primary transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span className="sr-only sm:not-sr-only">{t("AuthModal.signIn")}</span>
            </button>
            <button
              onClick={() => openAuth("register")}
              className="px-1.5 sm:px-3.5 py-1.5 text-xs font-semibold bg-primary hover:bg-primary-deep text-on-primary rounded-sm transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span className="sr-only sm:not-sr-only">{t("AuthModal.signUpNow")}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28 border-b border-hairline bg-radial from-canvas-soft via-canvas to-canvas">
        {/* Subtle decorative grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ededed_1px,transparent_1px),linear-gradient(to_bottom,#ededed_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-40 pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 relative z-10 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-canvas-soft border border-hairline text-ink mb-6 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-medium text-ink">{t("LandingPage.onlineAcademicResourcePortal")}</span>
          </div>

          {/* Heading */}
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-ink leading-tight sm:leading-tight mb-6">{t("LandingPage.discoverKnowledge")}<br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-deep via-primary to-emerald-400">{t("LandingPage.readWithoutLimits")}</span>
          </h1>

          {/* Subtitle */}
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-ink-mute leading-relaxed mb-8">{t("LandingPage.aSmartLibraryPlatformForFindingTextbooksAndSpecialist")}</p>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => openAuth("register")}
              className="w-full sm:w-auto px-6 py-3 bg-primary hover:bg-primary-deep text-on-primary font-semibold text-sm rounded-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer group"
            >
              <span>{t("LandingPage.exploreTheBookCatalog")}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button
              onClick={() => openAuth("login")}
              className="w-full sm:w-auto px-6 py-3 bg-canvas border border-hairline hover:border-ink text-ink font-semibold text-sm rounded-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-ink-mute" />
              <span>{t("LandingPage.signInToYourReaderAccount")}</span>
            </button>
          </div>

          {/* Book Catalog Preview Showcase */}
          <div className="mt-14 p-2 sm:p-3 rounded-lg bg-canvas-night/5 border border-hairline shadow-2xl max-w-4xl mx-auto">
            <div className="rounded-md bg-canvas-night border border-hairline-dark text-white p-5 sm:p-6 text-left relative overflow-hidden">
              <div className="flex items-center justify-between pb-4 border-b border-hairline-dark mb-5 text-xs text-ink-faint">
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-primary" />
                  <span className="font-semibold text-white">{t("LandingPage.featuredBooksThisWeek")}</span>
                </div>
                <span className="text-[10px] text-primary bg-primary/10 px-2 py-0.5 rounded-xs border border-primary/20">{t("LandingPage.newUPDATES")}</span>
              </div>

              {/* Sample Book Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                <div className="p-3.5 rounded-sm bg-canvas-night-soft border border-hairline-dark space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-primary font-medium px-1.5 py-0.5 rounded-xs bg-primary/15">{t("LandingPage.informationTechnology")}</span>
                    <span className="text-[10px] text-ink-faint">{t("LandingPage.8CopiesAvailable")}</span>
                  </div>
                  <h4 className="font-semibold text-white text-xs line-clamp-2">{t("LandingPage.cleanArchitectureAGuideToSoftwareStructure")}</h4>
                  <p className="text-[11px] text-ink-faint">Robert C. Martin</p>
                </div>

                <div className="p-3.5 rounded-sm bg-canvas-night-soft border border-hairline-dark space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-primary font-medium px-1.5 py-0.5 rounded-xs bg-primary/15">{t("LandingPage.economicsManagement")}</span>
                    <span className="text-[10px] text-ink-faint">{t("LandingPage.5CopiesAvailable")}</span>
                  </div>
                  <h4 className="font-semibold text-white text-xs line-clamp-2">{t("LandingPage.microeconomicsTheoryPracticalApplications")}</h4>
                  <p className="text-[11px] text-ink-faint">
                    N. Gregory Mankiw
                  </p>
                </div>

                <div className="p-3.5 rounded-sm bg-canvas-night-soft border border-hairline-dark space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-primary font-medium px-1.5 py-0.5 rounded-xs bg-primary/15">{t("LandingPage.lifeSkills")}</span>
                    <span className="text-[10px] text-ink-faint">{t("LandingPage.12CopiesAvailable")}</span>
                  </div>
                  <h4 className="font-semibold text-white text-xs line-clamp-2">{t("LandingPage.howToWinFriendsAndInfluencePeople")}</h4>
                  <p className="text-[11px] text-ink-faint">Dale Carnegie</p>
                </div>
              </div>

              {/* Quick Status Bar */}
              <div className="p-3 rounded-sm bg-canvas-night-soft border border-hairline-dark flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-ink-faint text-[11px]">
                  <CheckCircle className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span>{t("LandingPage.checkBookAvailabilityDirectlyAndRequestALoanRight")}</span>
                </div>
                <button
                  onClick={() => openAuth("login")}
                  className="text-xs text-primary hover:underline font-medium cursor-pointer self-start sm:self-auto"
                >{t("LandingPage.viewTheFullCatalog")}</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section
        id="stats"
        className="py-12 bg-canvas-soft border-b border-hairline"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-extrabold text-ink">
                10,000+
              </div>
              <p className="text-xs text-ink-mute">{t("LandingPage.bookTitlesTextbooks")}</p>
            </div>
            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-extrabold text-primary">
                50+
              </div>
              <p className="text-xs text-ink-mute">{t("LandingPage.fieldsOfStudy")}</p>
            </div>
            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-extrabold text-ink">
                100%
              </div>
              <p className="text-xs text-ink-mute">{t("LandingPage.freeForReaders")}</p>
            </div>
            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-extrabold text-primary">
                24/7
              </div>
              <p className="text-xs text-ink-mute">{t("LandingPage.onlineResourceSearch")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">{t("LandingPage.readerFeatures")}</span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">{t("LandingPage.everythingYouNeedForReadingAndLearning")}</h2>
          <p className="text-xs text-ink-mute">{t("LandingPage.designedToMakeSearchingSimpleSaveTimeAndInspire")}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {userFeatures.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-5 rounded-sm bg-canvas border border-hairline hover:border-ink transition-all hover:shadow-xs space-y-3 group"
              >
                <div className="w-9 h-9 rounded-sm bg-canvas-soft border border-hairline-cool flex items-center justify-center text-ink group-hover:text-primary transition-colors">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-sm text-ink">{item.title}</h3>
                <p className="text-xs text-ink-mute leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3 Steps Section */}
      <section
        id="steps"
        className="py-20 bg-canvas-soft border-y border-hairline"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">{t("LandingPage.borrowingProcess")}</span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">{t("LandingPage.borrowBooksInJust3Steps")}</h2>
            <p className="text-xs text-ink-mute">{t("LandingPage.simpleFastAndWithoutLongWaits")}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {userSteps.map((st, idx) => (
              <div
                key={idx}
                className="p-6 rounded-sm bg-canvas border border-hairline space-y-3 relative"
              >
                <span className="text-2xl font-bold text-primary/40 block">
                  {st.number}
                </span>
                <h3 className="font-bold text-sm text-ink">{st.title}</h3>
                <p className="text-xs text-ink-mute leading-relaxed">
                  {st.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{t("LandingPage.yourQuestionsAnswered")}</span>
          </div>
          <h2 className="text-2xl font-bold text-ink">{t("LandingPage.frequentlyAskedQuestions")}</h2>
        </div>

        <div className="space-y-3">
          {readerFaqs.map((f, i) => (
            <div
              key={i}
              className="p-4 rounded-sm bg-canvas border border-hairline space-y-1.5"
            >
              <h4 className="font-semibold text-xs sm:text-sm text-ink">
                {f.q}
              </h4>
              <p className="text-xs text-ink-mute leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Box */}
      <section className="py-16 bg-canvas border-t border-hairline">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="p-8 sm:p-12 rounded-lg bg-canvas-night border border-hairline-dark text-white text-center space-y-4 relative overflow-hidden">
            <div className="relative z-10 max-w-xl mx-auto space-y-3">
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">{t("LandingPage.startYourReadingJourneyToday")}</h3>
              <p className="text-xs text-ink-faint leading-relaxed">{t("LandingPage.createAFreeAccountToFindSaveAndBorrow")}</p>
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => openAuth("register")}
                  className="w-full sm:w-auto px-6 py-2.5 bg-primary hover:bg-primary-deep text-on-primary font-semibold text-xs rounded-sm transition-all shadow-sm cursor-pointer"
                >{t("LandingPage.createAReaderAccount")}</button>
                <button
                  onClick={() => openAuth("login")}
                  className="w-full sm:w-auto px-6 py-2.5 bg-canvas-night-soft hover:bg-hairline-dark border border-hairline-dark text-white font-medium text-xs rounded-sm transition-all cursor-pointer"
                >{t("LandingPage.signInToYourAccount")}</button>
              </div>
            </div>

            {/* Background glow */}
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-hairline py-8 bg-canvas text-xs text-ink-mute">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Logo size={20} />
            <span className="font-semibold text-ink">{t("Logo.digitalLibrary")}</span>
            <span>{t("LandingPage.onlineBookSearchAndBorrowingPlatform")}</span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span>{t("LandingPage.cloudComputingProject")}</span>
            <span>•</span>
            <span>{t("LandingPage.vietnamKoreaUniversityOfInformationAndCommunicationTechnologyVKU")}</span>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        defaultTab={authInitialMode}
      />
    </div>
  );
};
