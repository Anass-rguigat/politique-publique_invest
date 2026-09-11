import PageLayout from '../../components/layouts/PageLayout';
import { useProjetsCatalogue } from '../../api/useProjetsCatalogue';
import { OPPORTUNITES_CSS } from './opportunitesStyles';
import { HeroSection, ProjectsSection, PartenairesSection, PretInvest } from './components';

export default function OpportunitesPage() {
  const { projects, totalCount, totalProjectsCount, regions, sectors, loading, loadingPage, error, page, setPage, filters, setFilters, palierInvOptions, palierEmpOptions } = useProjetsCatalogue();

  return (
    <>
      <style>{OPPORTUNITES_CSS}</style>
      <PageLayout fullWidth>
        <HeroSection />
        <ProjectsSection
          projects={projects}
          totalCount={totalCount}
          totalProjectsCount={totalProjectsCount}
          regions={regions}
          sectors={sectors}
          loading={loading}
          loadingPage={loadingPage}
          error={error}
          page={page}
          setPage={setPage}
          filters={filters}
          setFilters={setFilters}
          palierInvOptions={palierInvOptions}
          palierEmpOptions={palierEmpOptions}
        />
        <PartenairesSection />
        <PretInvest />
      </PageLayout>
    </>
  );
}
