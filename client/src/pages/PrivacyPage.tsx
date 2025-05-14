import { useLanguageStore } from "../store/languageStore";
import { useTranslation } from "../lib/translations";
import { Layout } from "@/components/ui/layout/Layout";
import { PageTitle } from '@/components/ui/PageTitle';

export function PrivacyPage() {
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);

  return (
    <Layout>
      <PageTitle title="privacyPolicy" />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-4xl font-bold tracking-tight mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          {t("privacyPolicy")}
        </h1>

        <p className="text-sm text-muted-foreground mb-8">{t("lastUpdated")}</p>

        <div className="prose prose-sm md:prose-base lg:prose-lg dark:prose-invert space-y-8">
          <div className="bg-card rounded-xl p-6 shadow-md">
            <p className="lead text-lg">{t("privacyIntro")}</p>
          </div>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">{t("whatWeCollect")}</h2>
            <p>{t("whatWeCollectDesc")}</p>
            <ul className="space-y-4">
              <li>
                <h3 className="text-xl font-medium">
                  {t("youtubeAccountInfo")}
                </h3>
                <p className="text-muted-foreground">
                  {t("youtubeAccountDesc")}
                </p>
              </li>
              <li>
                <h3 className="text-xl font-medium">{t("videoData")}</h3>
                <p className="text-muted-foreground">{t("videoDataDesc")}</p>
              </li>
              <li>
                <h3 className="text-xl font-medium">{t("commentData")}</h3>
                <p className="text-muted-foreground">{t("commentDataDesc")}</p>
              </li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">{t("howWeUse")}</h2>
            <p>{t("howWeUseDesc")}</p>
            <ul className="space-y-4">
              <li>
                <h3 className="text-xl font-medium">
                  {t("commentManagement")}
                </h3>
                <p className="text-muted-foreground">
                  {t("commentManagementDesc")}
                </p>
              </li>
              <li>
                <h3 className="text-xl font-medium">{t("spamDetection")}</h3>
                <p className="text-muted-foreground">
                  {t("spamDetectionDesc")}
                </p>
              </li>
              <li>
                <h3 className="text-xl font-medium">{t("analytics")}</h3>
                <p className="text-muted-foreground">{t("analyticsDesc")}</p>
              </li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">{t("dataSecurity")}</h2>
            <p>{t("dataSecurityDesc")}</p>
            <ul className="space-y-4">
              <li>
                <h3 className="text-xl font-medium">{t("secureStorage")}</h3>
                <p className="text-muted-foreground">
                  {t("secureStorageDesc")}
                </p>
              </li>
              <li>
                <h3 className="text-xl font-medium">{t("limitedAccess")}</h3>
                <p className="text-muted-foreground">
                  {t("limitedAccessDesc")}
                </p>
              </li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">
              {t("thirdPartyServices")}
            </h2>
            <p>{t("thirdPartyServicesDesc")}</p>
            <ul className="space-y-4">
              <li>
                <h3 className="text-xl font-medium">{t("youtubeApi")}</h3>
                <p className="text-muted-foreground">{t("youtubeApiDesc")}</p>
              </li>
              <li>
                <h3 className="text-xl font-medium">{t("googleAuth")}</h3>
                <p className="text-muted-foreground">{t("googleAuthDesc")}</p>
              </li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">{t("yourRights")}</h2>
            <p>{t("yourRightsDesc")}</p>
            <ul className="space-y-4">
              <li>
                <h3 className="text-xl font-medium">{t("accessData")}</h3>
                <p className="text-muted-foreground">{t("accessDataDesc")}</p>
              </li>
              <li>
                <h3 className="text-xl font-medium">{t("deleteData")}</h3>
                <p className="text-muted-foreground">{t("deleteDataDesc")}</p>
              </li>
              <li>
                <h3 className="text-xl font-medium">{t("updateData")}</h3>
                <p className="text-muted-foreground">{t("updateDataDesc")}</p>
              </li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">{t("contactUs")}</h2>
            <p>{t("contactUsDesc")}</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">{t("changes")}</h2>
            <p>{t("changesDesc")}</p>
          </section>
        </div>
      </div>
    </Layout>
  );
}

export default PrivacyPage;
