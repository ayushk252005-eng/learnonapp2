import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import Courses from "./Courses";

import MyTests from "./MyTests";

import MyResults from "./MyResults";

import Materials from "./Materials";

import QuestionBank from "./QuestionBank";

import Tests from "./Tests";

import Students from "./Students";

import Finances from "./Finances";

import Analytics from "./Analytics";

import StudentDashboard from "./StudentDashboard";

import MyCourses from "./MyCourses";

import MyProfile from "./MyProfile";

import Home from "./Home";

import StudentLogin from "./StudentLogin";

import PublicStudentPortal from "./PublicStudentPortal";

import PublicTestTaking from "./PublicTestTaking";

import TestSeries from "./TestSeries";

import SeriesTests from "./SeriesTests";

import SeriesQuestionBank from "./SeriesQuestionBank";

import StudentSeriesTests from "./StudentSeriesTests";

import TestLeaderboard from "./TestLeaderboard";

import BuyTestSeries from "./BuyTestSeries";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    Courses: Courses,
    
    MyTests: MyTests,
    
    MyResults: MyResults,
    
    Materials: Materials,
    
    QuestionBank: QuestionBank,
    
    Tests: Tests,
    
    Students: Students,
    
    Finances: Finances,
    
    Analytics: Analytics,
    
    StudentDashboard: StudentDashboard,
    
    MyCourses: MyCourses,
    
    MyProfile: MyProfile,
    
    Home: Home,
    
    StudentLogin: StudentLogin,
    
    PublicStudentPortal: PublicStudentPortal,
    
    PublicTestTaking: PublicTestTaking,
    
    TestSeries: TestSeries,
    
    SeriesTests: SeriesTests,
    
    SeriesQuestionBank: SeriesQuestionBank,
    
    StudentSeriesTests: StudentSeriesTests,
    
    TestLeaderboard: TestLeaderboard,
    
    BuyTestSeries: BuyTestSeries,
    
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
                
                <Route path="/Courses" element={<Courses />} />
                
                <Route path="/MyTests" element={<MyTests />} />
                
                <Route path="/MyResults" element={<MyResults />} />
                
                <Route path="/Materials" element={<Materials />} />
                
                <Route path="/QuestionBank" element={<QuestionBank />} />
                
                <Route path="/Tests" element={<Tests />} />
                
                <Route path="/Students" element={<Students />} />
                
                <Route path="/Finances" element={<Finances />} />
                
                <Route path="/Analytics" element={<Analytics />} />
                
                <Route path="/StudentDashboard" element={<StudentDashboard />} />
                
                <Route path="/MyCourses" element={<MyCourses />} />
                
                <Route path="/MyProfile" element={<MyProfile />} />
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/StudentLogin" element={<StudentLogin />} />
                
                <Route path="/PublicStudentPortal" element={<PublicStudentPortal />} />
                
                <Route path="/PublicTestTaking" element={<PublicTestTaking />} />
                
                <Route path="/TestSeries" element={<TestSeries />} />
                
                <Route path="/SeriesTests" element={<SeriesTests />} />
                
                <Route path="/SeriesQuestionBank" element={<SeriesQuestionBank />} />
                
                <Route path="/StudentSeriesTests" element={<StudentSeriesTests />} />
                
                <Route path="/TestLeaderboard" element={<TestLeaderboard />} />
                
                <Route path="/BuyTestSeries" element={<BuyTestSeries />} />
                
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