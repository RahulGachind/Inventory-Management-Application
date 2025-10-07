import { Outlet } from 'react-router-dom';
import { StackedAlerts } from '../../../components/Alert';
import { Sidebar } from '../../../components/Sidebar';
import './RootLayout.css';

function RootLayout() {
    return (
        <div className="app-container">
            {/* HEADER */}

            {/* CONTENT */}
            <div className="app-main-container">
                <div className="app-outlet-container">
                    <Outlet />
                </div>

                <Sidebar />
            </div>

            <div className="app-alert-container">
                <StackedAlerts />
            </div>

            {/* FOOTER */}
        </div>
    );
}

export default RootLayout;
