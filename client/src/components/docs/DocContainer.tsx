import { useParams, Link } from "react-router-dom";
import { Book, FileText, HelpCircle, Code, Settings, Terminal, Database, Layers, Scale } from "lucide-react";
import { useLanguageStore } from "../../store/languageStore";
import { useTranslation } from "../../lib/translations";
import IndexDoc from "./IndexDoc";
import FaqDoc from "./FaqDoc";
import TranslationsDoc from "./TranslationsDoc";
import TechnicalDoc from "./TechnicalDoc";
import InstallationDoc from "./InstallationDoc";
import UserGuideDoc from "./UserGuideDoc";
import BuildFromSourceDoc from "./BuildFromSourceDoc";
import DependenciesSetupDoc from "./DependenciesSetupDoc";
import LicensesDoc from "./LicensesDoc";

// Navigation item component
interface NavItemProps {
  href: string;
  icon: React.ReactNode;
  title: string;
  active: boolean;
}

function NavItem({ href, icon, title, active }: NavItemProps) {
  return (
    <Link 
      to={href}
      className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        active 
          ? "bg-primary/10 text-primary" 
          : "hover:bg-muted hover:text-foreground"
      }`}
    >
      <span className="mr-2">{icon}</span>
      <span>{title}</span>
    </Link>
  );
}

export function DocContainer() {
  const { docId = "index" } = useParams<{ docId: string }>();
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);

  // Render the appropriate documentation component based on the docId
  const renderDocContent = () => {
    switch (docId) {
      case "index":
        return <IndexDoc />;
      case "faq":
        return <FaqDoc />;
      case "translations":
        return <TranslationsDoc />;
      case "technical-documentation":
        return <TechnicalDoc />;
      case "installation-guide":
        return <InstallationDoc />;
      case "user-guide":
        return <UserGuideDoc />;
      case "build-from-source":
        return <BuildFromSourceDoc />;
      case "dependencies-setup":
        return <DependenciesSetupDoc />;
      case "licenses":
        return <LicensesDoc />;
      // Add more documentation components as needed
      default:
        // For now, just show a message for docs that haven't been converted yet
        return (
          <div className="rounded-md bg-destructive/10 p-6 text-center">
            <h2 className="text-lg font-semibold text-destructive mb-2">{t("error")}</h2>
            <p>{t("failedToLoadDocumentation")}</p>
            <p className="mt-4">This documentation page is still in development.</p>
          </div>
        );
    }
  };

  return (
    <div className="container py-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar Navigation */}
        <div className="md:col-span-1">
          <div className="sticky top-24 space-y-1 bg-card/50 p-4 rounded-lg border border-border">
            <h3 className="font-medium text-lg mb-3">{t('documentation')}</h3>
            
            <NavItem 
              href="/docs" 
              icon={<Book className="h-4 w-4" />} 
              title={t('docNavOverview')}
              active={docId === "index"} 
            />
            
            <h4 className="font-medium text-sm text-muted-foreground mt-4 mb-2 px-3">{t('docNavGettingStarted')}</h4>
            <NavItem 
              href="/docs/installation-guide" 
              icon={<Settings className="h-4 w-4" />} 
              title={t('docNavInstallationGuide')}
              active={docId === "installation-guide"} 
            />
            <NavItem 
              href="/docs/build-from-source" 
              icon={<Terminal className="h-4 w-4" />} 
              title={t('docNavBuildFromSource')}
              active={docId === "build-from-source"} 
            />
            <NavItem 
              href="/docs/dependencies-setup" 
              icon={<Database className="h-4 w-4" />} 
              title={t('docNavDependenciesSetup')}
              active={docId === "dependencies-setup"} 
            />
            
            <h4 className="font-medium text-sm text-muted-foreground mt-4 mb-2 px-3">{t('docNavUserDocumentation')}</h4>
            <NavItem 
              href="/docs/user-guide" 
              icon={<FileText className="h-4 w-4" />} 
              title={t('docNavUserGuide')}
              active={docId === "user-guide"} 
            />
            <NavItem 
              href="/docs/technical-documentation" 
              icon={<Code className="h-4 w-4" />} 
              title={t('docNavTechnicalDocumentation')}
              active={docId === "technical-documentation"} 
            />
            
            <h4 className="font-medium text-sm text-muted-foreground mt-4 mb-2 px-3">{t('docNavAdditionalResources')}</h4>
            <NavItem 
              href="/docs/faq" 
              icon={<HelpCircle className="h-4 w-4" />} 
              title={t('docNavFAQ')}
              active={docId === "faq"} 
            />
            <NavItem 
              href="/docs/translations" 
              icon={<Layers className="h-4 w-4" />} 
              title={t('docNavTranslations')}
              active={docId === "translations"} 
            />
            <NavItem 
              href="/docs/licenses" 
              icon={<Scale className="h-4 w-4" />} 
              title={t('docNavLicenses')}
              active={docId === "licenses"} 
            />
          </div>
        </div>
        
        {/* Main Content */}
        <div className="md:col-span-3">
          {renderDocContent()}
        </div>
      </div>
    </div>
  );
}

export default DocContainer; 