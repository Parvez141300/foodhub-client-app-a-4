"use client";

import {
  GitCompare,
  Heart,
  Menu,
  SearchIcon,
  ShoppingCart,
} from "lucide-react";

import { cn } from "@/lib/utils";

import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import Image from "next/image";
import Link from "next/link";
import { ModeToggle } from "../ModeToggle";
import { DashboardAvatar } from "../dashboard-avatar";
import { useEffect, useState } from "react";
import { env } from "@/env";
import LoadingCircleSpinner from "@/components/global/LoadingCircleSpinner";
import Logo from "@/components/global/Logo";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { usePathname, useRouter } from "next/navigation";
import { Roles } from "@/constants/roles";
import { CategoryCuisineDietaryDropDown } from "./CategoryCuisineDietaryDropDown";

interface MenuItem {
  title: string;
  url: string;
  description?: string;
  icon?: React.ReactNode;
  items?: MenuItem[];
}

interface Navbar1Props {
  session?: any;
  className?: string;
  logo?: {
    url: string;
    src: string;
    alt: string;
    title: string;
    className?: string;
  };
  menu?: MenuItem[];
  auth?: {
    login: {
      title: string;
      url: string;
    };
    signup: {
      title: string;
      url: string;
    };
  };
}

const NEXT_PUBLIC_AUTH_URL = env.NEXT_PUBLIC_AUTH_URL;

const Navbar1 = ({
  session: initialSession,
  logo = {
    url: "/",
    src: "https://deifkwefumgah.cloudfront.net/shadcnblocks/block/logos/shadcnblockscom-icon.svg",
    alt: "logo",
    title: "Shadcnblocks.com",
  },
  menu = [
    { title: "Home", url: "/" },
    { title: "Meals", url: "/meals" },
    { title: "Providers", url: "/providers" },
    { title: "Contact", url: "/contact" },
    { title: "Dashboard", url: "/dashboard" },
  ],
  auth = {
    login: { title: "Login", url: "/login" },
    signup: { title: "Register", url: "/register" },
  },
  className,
}: Navbar1Props) => {
  const [session, setSession] = useState(initialSession);
  const [loading, setLoading] = useState(!!initialSession);

  // for navbar show and hide state
  const [isVisible, setIsVisible] = useState(true);

  const pathName = usePathname();
  const router = useRouter();

  useEffect(() => {
    const fetchSession = async () => {
      try {
        setLoading(true);
        const session = await fetch(`${NEXT_PUBLIC_AUTH_URL}/get-session`, {
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        });

        const data = await session.json();
        setSession(data);
      } catch (error) {
        setSession(null);
        setLoading(false);
      } finally {
        setLoading(false);
      }
    };

    fetchSession();

    if (!initialSession) {
      fetchSession();
    }
  }, [initialSession]);
  console.log(session?.user);

  // to hide and show navbar useEffect
  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScrollHideShow = () => {
      const currentScrollY = window.scrollY;

      const scrollDown = currentScrollY > lastScrollY;
      const scrollUp = currentScrollY < lastScrollY;

      if (scrollDown && currentScrollY > 500) {
        setIsVisible(false);
      } else if (scrollUp) {
        setIsVisible(true);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScrollHideShow, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScrollHideShow);
    };
  }, []);

  const handleLogout = async () => {
    setSession(null);
  };

  // search
  const handleSearch = (e: any) => {
    e.preventDefault();
    const form = e.target;
    const search = form.search.value;
    const isMealsRoute =
      pathName === "/meals" || pathName.startsWith("/meals/");

    const encodedSearch = encodeURIComponent(search);

    if (!isMealsRoute) {
      router.push(`/meals?s=${encodedSearch}`);
    } else {
      router.replace(`/meals?s=${encodedSearch}`);
    }
    console.log("form search input", search);
  };

  return (
    <div className="relative">
      <div
        className={cn(
          "fixed top-0 right-0 left-0 z-50 w-full bg-primary-foreground duration-500",
          className,
          isVisible ? "translate-y-0" : "-translate-y-full",
        )}
      >
        <div className="">
          {/* Desktop Menu */}
          <div className="hidden lg:flex lg:flex-col">
            {/* nav first */}
            <nav className="hidden items-center justify-between lg:flex w-full mx-auto px-4">
              <div className="flex flex-col items-center relative -left-2">
                {/* Logo */}
                <Logo />
              </div>
              <div className="flex gap-2 items-center">
                {/* search */}
                <form onSubmit={handleSearch}>
                  <InputGroup>
                    <InputGroupInput
                      name="search"
                      id="inline-start-input"
                      placeholder="Search..."
                    />
                    <InputGroupAddon align="inline-end">
                      <button type="submit" className="cursor-pointer">
                        <SearchIcon className="text-muted-foreground" />
                      </button>
                    </InputGroupAddon>
                  </InputGroup>
                </form>
                {/* buttons */}
                <div className="flex gap-2">
                  {/* theme switch */}
                  <ModeToggle />

                  {/* compare */}
                  <Button variant={"outline"} className="rounded-full w-8 h-8">
                    <Link href={"/customer-dashboard/my-wishlist"}>
                      <GitCompare className="w-5 h-5" />
                    </Link>
                  </Button>

                  {loading ? (
                    <LoadingCircleSpinner />
                  ) : session?.user ? (
                    <>
                      {session?.user.role === Roles.CUSTOMER && (
                        <>
                          {/* cart */}
                          <Button
                            variant={"outline"}
                            className="w-8 h-8 rounded-full"
                          >
                            <Link href={"/customer-dashboard/my-cart"}>
                              <ShoppingCart className="w-5 h-5" />
                            </Link>
                          </Button>
                          {/* wishlist */}
                          <Button
                            variant={"outline"}
                            className="rounded-full w-8 h-8"
                          >
                            <Link href={"/customer-dashboard/my-wishlist"}>
                              <Heart className="w-5 h-5" />
                            </Link>
                          </Button>
                        </>
                      )}

                      {/* after login avatar */}
                      <DashboardAvatar
                        userInfo={session?.user}
                        onLogout={handleLogout}
                      />
                    </>
                  ) : (
                    <>
                      {/* login and register */}
                      <Button asChild variant="outline" size="sm">
                        <Link href={auth.login.url}>{auth.login.title}</Link>
                      </Button>
                      <Button asChild size="sm">
                        <Link href={auth.signup.url}>{auth.signup.title}</Link>
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </nav>
            {/* nav  second*/}
            <div className="bg-primary py-2 px-4">
              <nav className="hidden lg:flex justify-between w-full mx-auto">
                {/* category, cuisine, dietery drop down */}
                <CategoryCuisineDietaryDropDown />
                {/* menus items */}
                <NavigationMenu className="">
                  <NavigationMenuList className="flex items-center gap-4">
                    {menu.map((item) => renderMenuItem(item))}
                  </NavigationMenuList>
                </NavigationMenu>
              </nav>
            </div>
          </div>

          {/* Mobile Menu */}
          <div className="flex justify-between items-center lg:hidden px-4">
            {/* Logo */}
            <Logo />
            {/* search */}
            <form onSubmit={handleSearch}>
              <InputGroup>
                <InputGroupInput
                  name="search"
                  id="inline-start-input"
                  placeholder="Search..."
                />
                <InputGroupAddon align="inline-end">
                  <button type="submit" className="cursor-pointer">
                    <SearchIcon className="text-muted-foreground" />
                  </button>
                </InputGroupAddon>
              </InputGroup>
            </form>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon">
                  <Menu className="size-4" />
                </Button>
              </SheetTrigger>
              <SheetContent className="overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>
                    <Link href={logo.url} className="flex items-center gap-2">
                      <Logo />
                    </Link>
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-6 p-4">
                  <Accordion
                    type="single"
                    collapsible
                    className="flex w-full flex-col gap-4"
                  >
                    {menu.map((item) => renderMobileMenuItem(item))}
                  </Accordion>

                  <div className="flex justify-between items-center">
                    <ModeToggle />

                    {/* compare */}
                    <Button
                      variant={"outline"}
                      className="rounded-full w-8 h-8"
                    >
                      <Link href={"/customer-dashboard/my-wishlist"}>
                        <GitCompare className="w-5 h-5" />
                      </Link>
                    </Button>
                    
                    {loading ? (
                      <LoadingCircleSpinner />
                    ) : session?.user ? (
                      <>
                        {session?.user.role === Roles.CUSTOMER && (
                          <>
                            <Button
                              variant={"outline"}
                              className="rounded-full w-8 h-8"
                            >
                              <Link href={"/customer-dashboard/my-wishlist"}>
                                <Heart className="w-5 h-5" />
                              </Link>
                            </Button>

                            <Button
                              variant={"outline"}
                              className="w-8 h-8 rounded-full"
                            >
                              <Link href={"/customer-dashboard/my-cart"}>
                                <ShoppingCart className="w-5 h-5" />
                              </Link>
                            </Button>
                          </>
                        )}
                        {/* after login avatar */}
                        <DashboardAvatar
                          userInfo={session?.user}
                          onLogout={handleLogout}
                        />
                      </>
                    ) : (
                      <div className="flex items-center gap-3">
                        {/* login and register */}
                        <Button asChild variant="outline" size="sm">
                          <Link href={auth.login.url}>{auth.login.title}</Link>
                        </Button>
                        <Button asChild size="sm">
                          <Link href={auth.signup.url}>
                            {auth.signup.title}
                          </Link>
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </div>
  );
};

const renderMenuItem = (item: MenuItem) => {
  const pathName = usePathname();
  return (
    <Link
      key={item.title}
      href={item.url}
      className={cn(
        `group inline-flex h-10 w-max items-center justify-center rounded-md  text-sm font-medium transition-colors hover:text-background duration-500`,
        item.url === pathName ? "text-background font-bold" : "",
      )}
    >
      {item.title}
    </Link>
  );
};

const renderMobileMenuItem = (item: MenuItem) => {
  const pathName = usePathname();
  return (
    <Link
      key={item.title}
      href={item.url}
      className={cn(
        `text-md font-semibold`,
        item.url === pathName ? "underline font-bold" : "",
      )}
    >
      {item.title}
    </Link>
  );
};

export { Navbar1 };
