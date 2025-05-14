import { Link } from "react-router-dom";
import {
  Mail,
  Coffee,
  CreditCard,
  Wallet,
  Heart,
  BookOpen,
  HelpCircle,
  Code,
  Settings,
  Users,
  Database,
  Layers,
  Terminal,
  Scale,
  MessageCircle,
  Shield,
  Github,
  Youtube,
  Instagram,
  Linkedin,
  Twitter,
} from "lucide-react";
import { useLanguageStore } from "../../../store/languageStore";
import { useTranslation } from "../../../lib/translations";

export function Footer() {
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);

  return (
    <footer className="bg-background border-t mt-auto">
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-lg font-medium mb-4">{t("appName")}</h3>
            <div className="flex flex-col space-y-2 mt-4 text-sm text-muted-foreground">
              <Link
                to="/privacy"
                className="hover:text-foreground transition-colors flex items-center"
              >
                <Shield className="h-4 w-4 mr-2" />
                {t("privacyPolicy")}
              </Link>
              <Link
                to="/terms"
                className="hover:text-foreground transition-colors flex items-center"
              >
                <Scale className="h-4 w-4 mr-2" />
                {t("termsOfService")}
              </Link>
              <Link
                to="/docs/licenses"
                className="hover:text-foreground transition-colors flex items-center"
              >
                <Scale className="h-4 w-4 mr-2" />
                <span>Licenses</span>
              </Link>
            </div>
          </div>

          {/* Documentation Group */}
          <div>
            <h3 className="text-lg font-medium mb-4">{t("documentation")}</h3>
            <div className="flex flex-col space-y-2 text-sm text-muted-foreground">
              <Link
                to="/docs"
                className="hover:text-foreground transition-colors flex items-center"
              >
                <BookOpen className="h-4 w-4 mr-2" />
                <span>{t("documentation")}</span>
              </Link>
              <Link
                to="/docs/installation-guide"
                className="hover:text-foreground transition-colors flex items-center"
              >
                <Settings className="h-4 w-4 mr-2" />
                <span>{t("installationGuideTitle")}</span>
              </Link>
              <Link
                to="/docs/build-from-source"
                className="hover:text-foreground transition-colors flex items-center"
              >
                <Terminal className="h-4 w-4 mr-2" />
                <span>{t("buildFromSource")}</span>
              </Link>
              <Link
                to="/docs/dependencies-setup"
                className="hover:text-foreground transition-colors flex items-center"
              >
                <Database className="h-4 w-4 mr-2" />
                <span>{t("docNavDependenciesSetup")}</span>
              </Link>
              <Link
                to="/docs/user-guide"
                className="hover:text-foreground transition-colors flex items-center"
              >
                <Users className="h-4 w-4 mr-2" />
                <span>{t("userGuide")}</span>
              </Link>
              <Link
                to="/docs/technical-documentation"
                className="hover:text-foreground transition-colors flex items-center"
              >
                <Code className="h-4 w-4 mr-2" />
                <span>{t("technicalDocs")}</span>
              </Link>
              <Link
                to="/docs/faq"
                className="hover:text-foreground transition-colors flex items-center"
              >
                <HelpCircle className="h-4 w-4 mr-2" />
                <span>{t("faq")}</span>
              </Link>
              <Link
                to="/docs/translations"
                className="hover:text-foreground transition-colors flex items-center"
              >
                <Layers className="h-4 w-4 mr-2" />
                <span>{t("translations")}</span>
              </Link>
              <Link
                to="/docs/user-guide#troubleshooting"
                className="hover:text-foreground transition-colors flex items-center"
              >
                <HelpCircle className="h-4 w-4 mr-2" />
                <span>{t("troubleshooting")}</span>
              </Link>
            </div>
          </div>

          {/* Social Media Group */}
          <div>
            <h3 className="text-lg font-medium mb-4">{t("connectWithUs")}</h3>
            <div className="grid grid-cols-1 gap-4">
              <Link
                to="mailto:hwalyonglance@gmail.com"
                target="_blank"
                className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Mail className="h-4 w-4 mr-2" />
                <span>hwalyonglance@gmail.com</span>
              </Link>
              <Link
                to="https://github.com/rusman-plat-d/pemburu-komen-judol"
                target="_blank"
                className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Github className="h-4 w-4 mr-2" />
                <span>{t("github")} @rusman-plat-d</span>
              </Link>
              <Link
                to="https://youtube.com/@rusman_plat_d"
                target="_blank"
                className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Youtube className="h-4 w-4 mr-2" />
                <span>YouTube @rusmanplatd</span>
              </Link>
              <Link
                to="https://t.me/rusman_plat_d"
                target="_blank"
                className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                <span>Telegram @rusman_plat_d</span>
              </Link>
              <Link
                to="https://instagram.com/rusman_plat_d/"
                target="_blank"
                className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Instagram className="h-4 w-4 mr-2" />
                <span>{t("instagram")} @rusman_plat_d</span>
              </Link>
              <Link
                to="https://www.linkedin.com/in/rusmanw2860/"
                target="_blank"
                className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Linkedin className="h-4 w-4 mr-2" />
                <span>{t("linkedin")} @rusmanw2860</span>
              </Link>
              <Link
                to="https://twitter.com/rusman_plat_d"
                target="_blank"
                className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Twitter className="h-4 w-4 mr-2" />
                <span>{t("twitter")} @rusman_plat_d</span>
              </Link>
            </div>
          </div>

          {/* Support Group */}
          <div>
            <h3 className="text-lg font-medium mb-4">{t("supportUs")}</h3>
            <div className="grid grid-cols-1 gap-4">
              <Link
                to="https://saweria.co/rusmanplatd"
                target="_blank"
                className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Wallet className="h-4 w-4 mr-2" />
                <span>{t("saweria")} @rusmanplatd</span>
              </Link>
              <Link
                to="https://tiptap.gg/@rusman_plat_d"
                target="_blank"
                className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Heart className="h-4 w-4 mr-2" />
                <span>{t("tiptap")} @rusman_plat_d</span>
              </Link>
              <Link
                to="https://trakteer.id/rusman_plat_d"
                target="_blank"
                className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Coffee className="h-4 w-4 mr-2" />
                <span>Trakteer @rusman_plat_d</span>
              </Link>
              <Link
                to="https://paypal.me/rusmanplatd"
                target="_blank"
                className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <CreditCard className="h-4 w-4 mr-2" />
                <span>{t("paypal")} @rusmanplatd</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
