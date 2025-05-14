import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { PageTitle } from '@/components/ui/PageTitle';
import DocContainer from "../components/docs/DocContainer";
import { Layout } from "@/components/ui/layout/Layout";

export function DocsPage() {
  const { docId } = useParams<{ docId: string }>();

  useEffect(() => {
    // Scroll to top when documentation page changes
    window.scrollTo(0, 0);
  }, [docId]);

  // Determine page title based on docId
  const getDocTitle = (id: string = '') => {
    switch(id) {
      case 'user-guide':
        return 'userGuide';
      case 'technical-documentation':
        return 'technicalDocumentation';
      case 'installation-guide':
        return 'installationGuide';
      case 'build-from-source':
        return 'buildFromSource';
      case 'dependencies-setup':
        return 'indexDocDependenciesSetupLink';
      case 'faq':
        return 'faq';
      case 'translations':
        return 'translations';
      case 'licenses':
        return 'licenses';
      default:
        return 'documentation';
    }
  };

  return (
    <Layout requireAuth={false}>
      <PageTitle title={getDocTitle(docId)} />
      <DocContainer />
    </Layout>
  );
}

export default DocsPage;
