import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Dashboard } from './pages/Dashboard'
import { ResourceDetail } from './pages/ResourceDetail'

// Environments group
import { EnvironmentList } from './forms/environment/EnvironmentList'
import { ServiceUnitList } from './forms/serviceunit/ServiceUnitList'
import { DeploymentList } from './forms/deployment/DeploymentList'

// Dependencies
import { DependenciesList } from './forms/dependencies/DependenciesList'

// Sources
import { GitRepositoryList } from './forms/gitrepository/GitRepositoryList'

// Builds
import { BuildList } from './forms/build/BuildList'
import { BuildForm } from './forms/build/BuildCreate'

// Events
// import { GitHubEventList } from './src/forms/githubevent/GitHubEventList'

// Networking
import { RouteList } from './forms/route/RouteList'
import { DomainList } from './forms/domain/DomainList'

// Create forms — existing
import { EnvironmentForm } from './forms/environment/EnvironmentForm'
// import { BuildForm }          from './forms/BuildForm'
// import { PackageForm }        from './forms/PackageForm'
import { ServiceUnitForm } from './forms/serviceunit/ServiceUnitForm'
import { DeploymentForm } from './forms/deployment/DeploymentForm'
import { GitRepositoryForm } from './forms/gitrepository/GitRepositoryForm'
import { GitHubEventForm } from './forms/githubevent/GitHubEventForm'
import { RouteForm } from './forms/route/RouteForm'
import { DomainForm } from './forms/domain/DomainForm'
//import { GitHubWebhookForm } from "./forms/GitHubWebhookForm"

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
          <Route path="/serviceunits/:namespace/:name/patch" element={<ServiceUnitForm />} />
          <Route path="/deployments/:namespace/:name/patch" element={<DeploymentForm />} />
          <Route path="/routes/:namespace/:name/patch" element={<RouteForm />} />
          <Route path="/domains/:namespace/:name/patch" element={<DomainForm />} />
          <Route path="/gitrepositories/:namespace/:name/patch" element={<GitRepositoryForm />} />
          <Route path="/githubevents/:namespace/:name/patch" element={<GitHubEventForm />} />

          {/* Builds */}
          <Route path="/builds"                        element={<BuildList />} />
          <Route path="/builds/new"                    element={<BuildForm />} />
          <Route path="/builds/:namespace/:name"       element={<ResourceDetail kind="builds" />} />
          <Route path="/builds/:namespace/:name/patch" element={<BuildForm mode="patch" />} />
          {/* <Route path="/packages"                            element={<PackageList />} />
          <Route path="/packages/new"                        element={<PackageForm />} /> */}
          <Route path="/packages/:namespace/:name"           element={<ResourceDetail kind="packages" />} />
          {/* <Route path="/packages/:namespace/:name/patch" element={<PackageForm mode="patch" />} /> */}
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
          {/* <Route path="/githubevents"                   element={<GitHubEventList />} /> */}
          <Route path="/githubevents/new"               element={<GitHubEventForm />} />
          <Route path="/githubevents/:namespace/:name"  element={<ResourceDetail kind="githubevents" />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
