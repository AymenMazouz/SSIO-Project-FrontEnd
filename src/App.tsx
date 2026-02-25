import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";

// Pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Overview from "./pages/dashboard/Overview";
import UsersManagement from "./pages/dashboard/UsersManagement";
import RolesManagement from "./pages/dashboard/RolesManagement";
import IoTManagement from "./pages/dashboard/IoTManagement";
import DataHistory from "./pages/dashboard/DataHistory";
import IntrusionDetection from "./pages/dashboard/IntrusionDetection";
import AlertsManagement from "./pages/dashboard/AlertsManagement";
import Customization from "./pages/dashboard/Customization";
import Profile from "./pages/dashboard/Profile";
import Settings from "./pages/dashboard/Settings";
import ActivityLogs from "./pages/dashboard/ActivityLogs";

// Form pages
import UserForm from "./pages/dashboard/users/UserForm";
import UserDetail from "./pages/dashboard/users/UserDetail";
import RoleForm from "./pages/dashboard/roles/RoleForm";
import RoleDetail from "./pages/dashboard/roles/RoleDetail";
import PermissionsManagement from "./pages/dashboard/PermissionsManagement";
import PermissionForm from "./pages/dashboard/permissions/PermissionForm";
import PermissionDetail from "./pages/dashboard/permissions/PermissionDetail";

// IoT pages
import ServiceGroupForm from "./pages/dashboard/iot/ServiceGroupForm";
import DeviceForm from "./pages/dashboard/iot/DeviceForm";
import DeviceDetail from "./pages/dashboard/iot/DeviceDetail";

// Entity pages
import EntityDataPage from "./pages/dashboard/entities/EntityDataPage";
import EntityDetail from "./pages/dashboard/entities/EntityDetail";
import EntityForm from "./pages/dashboard/entities/EntityForm";

// Alert pages
import AlertForm from "./pages/dashboard/alerts/AlertForm";
import AlertDetail from "./pages/dashboard/alerts/AlertDetail";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/dashboard" element={<Overview />} />
              <Route path="/dashboard/users" element={<UsersManagement />} />
              <Route path="/dashboard/users/new" element={<UserForm />} />
              <Route path="/dashboard/users/edit/:id" element={<UserForm />} />
              <Route path="/dashboard/users/:id" element={<UserDetail />} />
              <Route path="/dashboard/roles" element={<RolesManagement />} />
              <Route path="/dashboard/roles/new" element={<RoleForm />} />
              <Route path="/dashboard/roles/edit/:id" element={<RoleForm />} />
              <Route path="/dashboard/roles/:id" element={<RoleDetail />} />
              <Route path="/dashboard/permissions" element={<PermissionsManagement />} />
              <Route path="/dashboard/permissions/new" element={<PermissionForm />} />
              <Route path="/dashboard/permissions/:id/edit" element={<PermissionForm />} />
              <Route path="/dashboard/permissions/:id" element={<PermissionDetail />} />
              <Route path="/dashboard/iot" element={<IoTManagement />} />
              <Route path="/dashboard/iot/groups/new" element={<ServiceGroupForm />} />
              <Route path="/dashboard/iot/devices/new" element={<DeviceForm />} />
              <Route path="/dashboard/iot/devices/:id" element={<DeviceDetail />} />
              <Route path="/dashboard/entities" element={<EntityDataPage />} />
              <Route path="/dashboard/entities/new" element={<EntityForm />} />
              <Route path="/dashboard/entities/:id" element={<EntityDetail />} />
              <Route path="/dashboard/history" element={<DataHistory />} />
              <Route path="/dashboard/intrusion" element={<IntrusionDetection />} />
              <Route path="/dashboard/alerts" element={<AlertsManagement />} />
              <Route path="/dashboard/alerts/new" element={<AlertForm />} />
              <Route path="/dashboard/alerts/edit/:id" element={<AlertForm />} />
              <Route path="/dashboard/alerts/:id" element={<AlertDetail />} />
              <Route path="/dashboard/activity-logs" element={<ActivityLogs />} />
              <Route path="/dashboard/customization" element={<Customization />} />
              <Route path="/dashboard/profile" element={<Profile />} />
              <Route path="/dashboard/settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
