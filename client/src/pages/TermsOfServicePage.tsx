import { useLanguageStore } from "../store/languageStore";
import { useTranslation } from "../lib/translations";
import { Layout } from "@/components/ui/layout/Layout";
import { PageTitle } from '@/components/ui/PageTitle';

export function TermsOfServicePage() {
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);

  return (
    <>
      <PageTitle title="termsOfService" />
      <Layout>
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <h1 className="text-4xl font-bold tracking-tight mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            {t("termsOfServiceTitle")}
          </h1>

          <p className="text-sm text-muted-foreground mb-8">{t("lastUpdated")}</p>

          <div className="bg-card rounded-xl p-6 shadow-md mb-8">
            <p className="lead text-lg">{t("termsIntro")}</p>
          </div>

          {/* Acceptance of Terms */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t("acceptanceTitle")}
            </h2>
            <p>{t("acceptanceDesc")}</p>
          </section>

          {/* Service Description */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">{t("serviceTitle")}</h2>
            <p>{t("serviceDesc")}</p>
          </section>

          {/* User Responsibilities */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t("userResponsibilitiesTitle")}
            </h2>
            <p>{t("userResponsibilitiesDesc")}</p>
            <ul className="pl-6 mt-4">
              <li>{t("responsibility1")}</li>
              <li>{t("responsibility2")}</li>
              <li>{t("responsibility3")}</li>
              <li>{t("responsibility4")}</li>
            </ul>
          </section>

          {/* Google/YouTube Account Integration */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t("accountIntegrationTitle")}
            </h2>
            <p>{t("accountIntegrationDesc")}</p>
            <ul className="pl-6 mt-4">
              <li>{t("integration1")}</li>
              <li>{t("integration2")}</li>
              <li>{t("integration3")}</li>
            </ul>
          </section>

          {/* Data Usage and Privacy */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">{t("dataUsageTitle")}</h2>
            <p>{t("dataUsageDesc")}</p>
          </section>

          {/* Service Limitations */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t("limitationsTitle")}
            </h2>
            <p>{t("limitationsDesc")}</p>
            <ul className="pl-6 mt-4">
              <li>{t("limitation1")}</li>
              <li>{t("limitation2")}</li>
              <li>{t("limitation3")}</li>
            </ul>
          </section>

          {/* Termination */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t("terminationTitle")}
            </h2>
            <p>{t("terminationDesc")}</p>
            <ul className="pl-6 mt-4">
              <li>{t("termination1")}</li>
              <li>{t("termination2")}</li>
              <li>{t("termination3")}</li>
            </ul>
          </section>

          {/* Changes to Terms */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">{t("changesTitle")}</h2>
            <p>{t("changesDesc")}</p>
          </section>

          {/* Contact Information */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">{t("contactTitle")}</h2>
            <p>
              {t("contactDesc")}
              <br />
              <a
                href={`mailto:${t("contactEmail")}`}
                className="text-blue-500 hover:text-blue-700 transition-colors"
              >
                {t("contactEmail")}
              </a>
            </p>
          </section>

          {/* Disclaimer */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t("disclaimerTitle")}
            </h2>
            <p>{t("disclaimerDesc")}</p>
          </section>
        </div>
      </Layout>
    </>
  );
}
