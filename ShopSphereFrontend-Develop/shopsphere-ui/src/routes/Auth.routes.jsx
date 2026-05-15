
import ForgotPassword from '../pages/AuthPages/ForgotPasswordPage';
import LoginPage from '../pages/AuthPages/LoginPage';
import SignUpPage from '../pages/AuthPages/SignUpPage';
import HomePage from '../pages/HomePage';

 
const AuthRoutes = [
  {path:"/",element:<HomePage/>},
  {path: "/signup", element: <SignUpPage /> },
  {path:"/login",element:<LoginPage/>},
  {path:"/forgotpassword",element:<ForgotPassword/>},
];
export { AuthRoutes };