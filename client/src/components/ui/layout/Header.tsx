import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../../../store/authStore";
import { useLanguageStore } from "../../../store/languageStore";
import { useTranslation } from "../../../lib/translations";
import { Button } from "../button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../dropdown-menu";
import { LanguageSwitcher } from "../LanguageSwitcher";
import { ThemeSwitcher } from "../ThemeSwitcher";
import { Avatar, AvatarFallback, AvatarImage } from "../avatar";
import {
  Home,
  VideoIcon,
  Menu,
  X,
  LogOut,
  User,
  PlusSquare,
  MessageSquareX,
  ShieldBan,
} from "lucide-react";

export function Header() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-background border-b sticky top-0 z-10">
      <div className="container flex items-center justify-between h-16 mx-auto px-4">
        <div className="flex items-center">
          <Link
            to="/"
            className="text-xl font-bold flex items-center space-x-2"
          >
            <VideoIcon className="h-6 w-6 text-primary" />
            <span>{t("appName")}</span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-4">
          {isAuthenticated && (
            <>
              <Link to="/" className="text-sm font-medium hover:text-primary">
                {t("dashboard")}
              </Link>
              <Link
                to="/videos"
                className="text-sm font-medium hover:text-primary"
              >
                {t("videos")}
              </Link>
              <Link
                to="/shorts"
                className="text-sm font-medium hover:text-primary"
              >
                {t("shorts")}
              </Link>
              <Link
                to="/comments"
                className="text-sm font-medium hover:text-primary"
              >
                {t("comments")}
              </Link>
              <Link
                to="/blacklisted-words"
                className="text-sm font-medium hover:text-primary"
              >
                {t("blacklistedWords")}
              </Link>
            </>
          )}
        </nav>

        {/* User Menu */}
        <div className="flex items-center space-x-4">
          <LanguageSwitcher />
          <ThemeSwitcher />
          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-8 w-8 rounded-full"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.picture} alt={user?.name} />
                    <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{t("myAccount")}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  <span>{user?.name}</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => logout()}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>{t("logOut")}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button onClick={() => useAuthStore.getState().login()}>
              {t("signIn")}
            </Button>
          )}

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-background border-t py-2">
          <div className="container mx-auto px-4">
            {isAuthenticated ? (
              <div className="flex flex-col space-y-2">
                <Link
                  to="/"
                  className="flex items-center px-4 py-2 hover:bg-muted rounded-md"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Home className="h-5 w-5 mr-2" />
                  {t("dashboard")}
                </Link>
                <Link
                  to="/videos"
                  className="flex items-center px-4 py-2 hover:bg-muted rounded-md"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <VideoIcon className="h-5 w-5 mr-2" />
                  {t("videos")}
                </Link>
                <Link
                  to="/shorts"
                  className="flex items-center px-4 py-2 hover:bg-muted rounded-md"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <PlusSquare className="h-5 w-5 mr-2" />
                  {t("shorts")}
                </Link>
                <Link
                  to="/comments"
                  className="flex items-center px-4 py-2 hover:bg-muted rounded-md"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <MessageSquareX className="h-5 w-5 mr-2" />
                  {t("comments")}
                </Link>
                <Link
                  to="/blacklisted-words"
                  className="flex items-center px-4 py-2 hover:bg-muted rounded-md"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <ShieldBan className="h-5 w-5 mr-2" />
                  {t("blacklistedWords")}
                </Link>
              </div>
            ) : (
              <div className="px-4 py-2">
                <Button onClick={() => useAuthStore.getState().login()}>
                  {t("signIn")}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
