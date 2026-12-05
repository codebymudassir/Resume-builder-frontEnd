import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Menu, X, LogOut, LayoutDashboard, LayoutTemplate } from 'lucide-react';
import { logout } from '../app/features/authSlice';
import logo from '../../public/logo.svg';
import './Navbar.css';

export default function Navbar({ variant = 'workspace' }) {
  const { user } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);
  const header = useRef(null);
  const isPublic = variant === 'public';
  useEffect(() => { setOpen(false); }, [location.pathname, location.search]);
  useEffect(() => {
    if (!open) return;
    const keydown = event => { if (event.key === 'Escape') { setOpen(false); menuButton.current?.focus(); } };
    const outside = event => { if (!header.current?.contains(event.target)) setOpen(false); };
    document.addEventListener('keydown', keydown);
    document.addEventListener('pointerdown', outside);
    return () => { document.removeEventListener('keydown', keydown); document.removeEventListener('pointerdown', outside); };
  }, [open]);
  const signOut = () => { dispatch(logout()); setOpen(false); navigate('/'); };
  const close = () => setOpen(false);
  const navigation = isPublic ? <><a href="#features" onClick={close}>Features</a><a href="#templates" onClick={close}>Templates</a><a href="#how-it-works" onClick={close}>How it works</a><a href="#faq" onClick={close}>FAQs</a></> : <><NavLink to="/app" end onClick={close}><LayoutDashboard size={16} /> Dashboard</NavLink><NavLink to="/app/templates" onClick={close}><LayoutTemplate size={16} /> Templates</NavLink><NavLink to="/interview-agent" onClick={close}>Interview practice</NavLink></>;
  const actions = user ? <>{isPublic ? <Link className="site-nav-primary" to="/app" onClick={close}>My dashboard</Link> : <span className="site-nav-user"><span className="site-nav-avatar">{user.name?.trim().charAt(0).toUpperCase() || 'U'}</span><span>{user.name?.split(' ')[0] || 'My account'}</span></span>}<button className="site-nav-logout" onClick={signOut} aria-label="Sign out"><LogOut size={16} /><span>Sign out</span></button></> : <><Link className="site-nav-login" to="/app?state=login" onClick={close}>Log in</Link><Link className="site-nav-primary" to="/app?state=register" onClick={close}>Get started</Link></>;
  return <header className="site-header no-print" ref={header}><nav className="site-nav" aria-label="Main navigation"><Link className="site-brand" to="/" aria-label="Resume Builder home"><img src={logo} alt="Resume Builder" /><span>{isPublic ? 'BUILD YOUR NEXT CHAPTER' : 'WORKSPACE'}</span></Link><div className="site-nav-desktop-links">{navigation}</div><div className="site-nav-desktop-actions">{actions}</div><button ref={menuButton} className="site-menu-button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="site-mobile-navigation" onClick={() => setOpen(value => !value)}>{open ? <X size={22} /> : <Menu size={22} />}</button></nav>{open && <div className="site-mobile-navigation" id="site-mobile-navigation"><div className="site-mobile-links">{navigation}</div><div className="site-mobile-actions">{actions}</div></div>}</header>;
}
