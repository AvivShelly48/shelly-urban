import React, { Suspense } from 'react';
import Layout from "./Layout.jsx";
import { UserProvider } from '@/components/auth/UserContext';

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

// Lazy-loaded page components for code splitting
const Dashboard = React.lazy(() => import("./Dashboard"));
const Contractors = React.lazy(() => import("./Contractors"));
const Agreements = React.lazy(() => import("./Agreements"));
const AddContractor = React.lazy(() => import("./AddContractor"));
const Budget = React.lazy(() => import("./Budget"));
const Orders = React.lazy(() => import("./Orders"));
const Plans = React.lazy(() => import("./Plans"));
const Sales = React.lazy(() => import("./Sales"));
const Gantt = React.lazy(() => import("./Gantt"));
const CreateOrder = React.lazy(() => import("./CreateOrder"));
const ItemSearch = React.lazy(() => import("./ItemSearch"));
const OrderBasket = React.lazy(() => import("./OrderBasket"));
const PriceCompare = React.lazy(() => import("./PriceCompare"));
const SiteManagement = React.lazy(() => import("./SiteManagement"));
const SitePhotosPage = React.lazy(() => import("./SitePhotosPage"));
const DefectsPage = React.lazy(() => import("./DefectsPage"));
const DriveManager = React.lazy(() => import("./DriveManager"));
const SiteApartments = React.lazy(() => import("./SiteApartments"));
const ContractorDetails = React.lazy(() => import("./ContractorDetails"));
const AddAgreement = React.lazy(() => import("./AddAgreement"));
const BulkImportGuide = React.lazy(() => import("./BulkImportGuide"));
const DataCleanupGuide = React.lazy(() => import("./DataCleanupGuide"));
const AccessDenied = React.lazy(() => import("./AccessDenied"));
const AddConstructionSite = React.lazy(() => import("./AddConstructionSite"));
const ManualContractorImport = React.lazy(() => import("./ManualContractorImport"));
const Products = React.lazy(() => import("./Products"));
const Projects = React.lazy(() => import("./Projects"));
const ProjectDetails = React.lazy(() => import("./ProjectDetails"));
const AgreementDetails = React.lazy(() => import("./AgreementDetails"));
const SiteJournalPage = React.lazy(() => import("./SiteJournalPage"));
const SetupProfilePage = React.lazy(() => import("./SetupProfilePage"));
const ApartmentFile = React.lazy(() => import("./ApartmentFile"));
const ApartmentArchive = React.lazy(() => import("./ApartmentArchive"));
const ReportDefect = React.lazy(() => import("./ReportDefect"));
const TestDriveConnection = React.lazy(() => import("./TestDriveConnection"));
const TenantChanges = React.lazy(() => import("./TenantChanges"));
const CreateChangeOrder = React.lazy(() => import("./CreateChangeOrder"));
const TenantChangeOrderApproval = React.lazy(() => import("./TenantChangeOrderApproval"));
const ContractorInvoices = React.lazy(() => import("./ContractorInvoices"));
const TestEmailPage = React.lazy(() => import("./TestEmailPage"));
const PendingApproval = React.lazy(() => import("./PendingApproval"));
const UserManagement = React.lazy(() => import("./UserManagement"));
const WelcomeNewUser = React.lazy(() => import("./WelcomeNewUser"));

const PageLoader = () => (
    <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>
);

const PAGES = {
    Dashboard,
    Contractors,
    Agreements,
    AddContractor,
    Budget,
    Orders,
    Plans,
    Sales,
    Gantt,
    CreateOrder,
    ItemSearch,
    OrderBasket,
    PriceCompare,
    SiteManagement,
    SitePhotosPage,
    DefectsPage,
    DriveManager,
    SiteApartments,
    ContractorDetails,
    AddAgreement,
    BulkImportGuide,
    DataCleanupGuide,
    AccessDenied,
    AddConstructionSite,
    ManualContractorImport,
    Products,
    Projects,
    ProjectDetails,
    AgreementDetails,
    SiteJournalPage,
    SetupProfilePage,
    ApartmentFile,
    ApartmentArchive,
    ReportDefect,
    TestDriveConnection,
    TenantChanges,
    CreateChangeOrder,
    TenantChangeOrderApproval,
    ContractorInvoices,
    TestEmailPage,
    PendingApproval,
    UserManagement,
    WelcomeNewUser,
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Suspense fallback={<PageLoader />}>
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/Dashboard" element={<Dashboard />} />
                    <Route path="/Contractors" element={<Contractors />} />
                    <Route path="/Agreements" element={<Agreements />} />
                    <Route path="/AddContractor" element={<AddContractor />} />
                    <Route path="/Budget" element={<Budget />} />
                    <Route path="/Orders" element={<Orders />} />
                    <Route path="/Plans" element={<Plans />} />
                    <Route path="/Sales" element={<Sales />} />
                    <Route path="/Gantt" element={<Gantt />} />
                    <Route path="/CreateOrder" element={<CreateOrder />} />
                    <Route path="/ItemSearch" element={<ItemSearch />} />
                    <Route path="/OrderBasket" element={<OrderBasket />} />
                    <Route path="/PriceCompare" element={<PriceCompare />} />
                    <Route path="/SiteManagement" element={<SiteManagement />} />
                    <Route path="/SitePhotosPage" element={<SitePhotosPage />} />
                    <Route path="/DefectsPage" element={<DefectsPage />} />
                    <Route path="/DriveManager" element={<DriveManager />} />
                    <Route path="/SiteApartments" element={<SiteApartments />} />
                    <Route path="/ContractorDetails" element={<ContractorDetails />} />
                    <Route path="/AddAgreement" element={<AddAgreement />} />
                    <Route path="/BulkImportGuide" element={<BulkImportGuide />} />
                    <Route path="/DataCleanupGuide" element={<DataCleanupGuide />} />
                    <Route path="/AccessDenied" element={<AccessDenied />} />
                    <Route path="/AddConstructionSite" element={<AddConstructionSite />} />
                    <Route path="/ManualContractorImport" element={<ManualContractorImport />} />
                    <Route path="/Products" element={<Products />} />
                    <Route path="/Projects" element={<Projects />} />
                    <Route path="/ProjectDetails" element={<ProjectDetails />} />
                    <Route path="/AgreementDetails" element={<AgreementDetails />} />
                    <Route path="/SiteJournalPage" element={<SiteJournalPage />} />
                    <Route path="/SetupProfilePage" element={<SetupProfilePage />} />
                    <Route path="/ApartmentFile" element={<ApartmentFile />} />
                    <Route path="/ApartmentArchive" element={<ApartmentArchive />} />
                    <Route path="/ReportDefect" element={<ReportDefect />} />
                    <Route path="/TestDriveConnection" element={<TestDriveConnection />} />
                    <Route path="/TenantChanges" element={<TenantChanges />} />
                    <Route path="/CreateChangeOrder" element={<CreateChangeOrder />} />
                    <Route path="/TenantChangeOrderApproval" element={<TenantChangeOrderApproval />} />
                    <Route path="/ContractorInvoices" element={<ContractorInvoices />} />
                    <Route path="/TestEmailPage" element={<TestEmailPage />} />
                    <Route path="/PendingApproval" element={<PendingApproval />} />
                    <Route path="/UserManagement" element={<UserManagement />} />
                    <Route path="/WelcomeNewUser" element={<WelcomeNewUser />} />
                </Routes>
            </Suspense>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <UserProvider>
                <PagesContent />
            </UserProvider>
        </Router>
    );
}