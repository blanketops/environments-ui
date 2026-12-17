import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Dashboard } from './pages/Dashboard'
import { ResourceDetail } from './pages/ResourceDetail'

// Environments group
import { EnvironmentList }   from './pages/environments/EnvironmentList'
import { BuildList }          from './pages/environments/BuildList'
import { PackageList }        from './pages/environments/PackageList'
import { ServiceUnitList }    from './pages/environments/ServiceUnitList'
import { DeploymentList }     from './pages/environments/DeploymentList'

// Dependencies
import { DependenciesList }   from './pages/dependencies/DependenciesList'

// Sources
import { GitRepositoryList }  from './pages/sources/GitRepositoryList'

// Events
import { GitHubEventList }    from './pages/events/GitHubEventList'

// Networking
import { RouteList }          from './pages/networking/RouteList'
import { DomainList }         from './pages/networking/DomainList'

// Create forms — existing
import { EnvironmentForm }    from './forms/EnvironmentForm'
import { BuildForm }          from './forms/BuildForm'
import { PackageForm }        from './forms/PackageForm'
import { ServiceUnitForm }    from './forms/ServiceUnitForm'
import { DeploymentForm }     from './forms/DeploymentForm'
import { GitRepositoryForm }  from './forms/GitRepositoryForm'
import { GitHubEventForm }    from './forms/GitHubEventForm'
import { RouteForm }          from './forms/RouteForm'
import { DomainForm }         from './forms/DomainForm'

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/"          element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />

          {/* Environments */}
          <Route path="/environments"                        element={<EnvironmentList />} />
          <Route path="/environments/new"                    element={<EnvironmentForm />} />
          <Route path="/environments/:namespace/:name"       element={<ResourceDetail kind="environments" />} />
          <Route path="/environments/:namespace/:name/patch" element={<EnvironmentForm />} />
          <Route path="/builds"                              element={<BuildList />} />
          <Route path="/builds/new"                          element={<BuildForm />} />
          <Route path="/builds/:namespace/:name"             element={<ResourceDetail kind="builds" />} />
          <Route path="/builds/:namespace/:name/patch"       element={<BuildForm />} />
          <Route path="/packages"                            element={<PackageList />} />
          <Route path="/packages/new"                        element={<PackageForm />} />
          <Route path="/packages/:namespace/:name"           element={<ResourceDetail kind="packages" />} />
          <Route path="/packages/:namespace/:name/patch"     element={<PackageForm />} />
          <Route path="/serviceunits"                        element={<ServiceUnitList />} />
          <Route path="/serviceunits/new"                    element={<ServiceUnitForm />} />
          <Route path="/serviceunits/:namespace/:name"       element={<ResourceDetail kind="serviceunits" />} />
          <Route path="/deployments"                         element={<DeploymentList />} />
          <Route path="/deployments/new"                     element={<DeploymentForm />} />
          <Route path="/deployments/:namespace/:name"        element={<ResourceDetail kind="deployments" />} />

          {/* Networking */}
          <Route path="/routes"                       element={<RouteList />} />
          <Route path="/routes/new"                   element={<RouteForm />} />
          <Route path="/routes/:namespace/:name"      element={<ResourceDetail kind="routes" />} />
          <Route path="/domains"                      element={<DomainList />} />
          <Route path="/domains/new"                  element={<DomainForm />} />
          <Route path="/domains/:namespace/:name"     element={<ResourceDetail kind="domains" />} />

          {/* Dependencies */}
          <Route path="/dependencies"         element={<DependenciesList />} />
          <Route path="/dependencies/:name"   element={<DependenciesList />} />

          {/* Sources */}
          <Route path="/gitrepositories"                    element={<GitRepositoryList />} />
          <Route path="/gitrepositories/new"                element={<GitRepositoryForm />} />
          <Route path="/gitrepositories/:namespace/:name"   element={<ResourceDetail kind="gitrepositories" />} />

          {/* Events */}
          <Route path="/githubevents"                   element={<GitHubEventList />} />
          <Route path="/githubevents/new"               element={<GitHubEventForm />} />
          <Route path="/githubevents/:namespace/:name"  element={<ResourceDetail kind="githubevents" />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
