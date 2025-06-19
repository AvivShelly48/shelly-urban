import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import Contractors from "./Contractors";

import Agreements from "./Agreements";

import AddContractor from "./AddContractor";

import Budget from "./Budget";

import Orders from "./Orders";

import Plans from "./Plans";

import Sales from "./Sales";

import Gantt from "./Gantt";

import CreateOrder from "./CreateOrder";

import ItemSearch from "./ItemSearch";

import OrderBasket from "./OrderBasket";

import PriceCompare from "./PriceCompare";

import SiteManagement from "./SiteManagement";

import SitePhotosPage from "./SitePhotosPage";

import DefectsPage from "./DefectsPage";

import DriveManager from "./DriveManager";

import SiteApartments from "./SiteApartments";

import ContractorDetails from "./ContractorDetails";

import AddAgreement from "./AddAgreement";

import BulkImportGuide from "./BulkImportGuide";

import DataCleanupGuide from "./DataCleanupGuide";

import AccessDenied from "./AccessDenied";

import AddConstructionSite from "./AddConstructionSite";

import ManualContractorImport from "./ManualContractorImport";

import Products from "./Products";

import Projects from "./Projects";

import ProjectDetails from "./ProjectDetails";

import AgreementDetails from "./AgreementDetails";

import SiteJournalPage from "./SiteJournalPage";

import SetupProfilePage from "./SetupProfilePage";

import ApartmentFile from "./ApartmentFile";

import ApartmentArchive from "./ApartmentArchive";

import ReportDefect from "./ReportDefect";

import TestDriveConnection from "./TestDriveConnection";

import TenantChanges from "./TenantChanges";

import CreateChangeOrder from "./CreateChangeOrder";

import TenantChangeOrderApproval from "./TenantChangeOrderApproval";

import ContractorInvoices from "./ContractorInvoices";

import TestEmailPage from "./TestEmailPage";

import PendingApproval from "./PendingApproval";

import UserManagement from "./UserManagement";

import WelcomeNewUser from "./WelcomeNewUser";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    Contractors: Contractors,
    
    Agreements: Agreements,
    
    AddContractor: AddContractor,
    
    Budget: Budget,
    
    Orders: Orders,
    
    Plans: Plans,
    
    Sales: Sales,
    
    Gantt: Gantt,
    
    CreateOrder: CreateOrder,
    
    ItemSearch: ItemSearch,
    
    OrderBasket: OrderBasket,
    
    PriceCompare: PriceCompare,
    
    SiteManagement: SiteManagement,
    
    SitePhotosPage: SitePhotosPage,
    
    DefectsPage: DefectsPage,
    
    DriveManager: DriveManager,
    
    SiteApartments: SiteApartments,
    
    ContractorDetails: ContractorDetails,
    
    AddAgreement: AddAgreement,
    
    BulkImportGuide: BulkImportGuide,
    
    DataCleanupGuide: DataCleanupGuide,
    
    AccessDenied: AccessDenied,
    
    AddConstructionSite: AddConstructionSite,
    
    ManualContractorImport: ManualContractorImport,
    
    Products: Products,
    
    Projects: Projects,
    
    ProjectDetails: ProjectDetails,
    
    AgreementDetails: AgreementDetails,
    
    SiteJournalPage: SiteJournalPage,
    
    SetupProfilePage: SetupProfilePage,
    
    ApartmentFile: ApartmentFile,
    
    ApartmentArchive: ApartmentArchive,
    
    ReportDefect: ReportDefect,
    
    TestDriveConnection: TestDriveConnection,
    
    TenantChanges: TenantChanges,
    
    CreateChangeOrder: CreateChangeOrder,
    
    TenantChangeOrderApproval: TenantChangeOrderApproval,
    
    ContractorInvoices: ContractorInvoices,
    
    TestEmailPage: TestEmailPage,
    
    PendingApproval: PendingApproval,
    
    UserManagement: UserManagement,
    
    WelcomeNewUser: WelcomeNewUser,
    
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
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}