"use client";
import React, { useEffect, useState } from "react";
import AccountAside from "../account/AccountAside";
import { usePathname } from "next/navigation";

const AccountLayout = ({ children }) => {
  const pathname = usePathname();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkWidth = () => setIsMobile(window.innerWidth < 750);

    checkWidth();
    window.addEventListener("resize", checkWidth);

    return () => window.removeEventListener("resize", checkWidth);
  }, []);

  // The sign-in page lives at /account/login (Shopify's path, 2026-12-01)
  // but is not part of the signed-in account area: no aside or wrapper.
  if (pathname === "/account/login") return children;

  const shouldShowAside =
    !isMobile || (isMobile && pathname === "/account"); 

    return (
    <div className="account_wrapper">
      {shouldShowAside && (
        <div className="settings__left">
          <AccountAside />
        </div>
      )}
      {children}
    </div>
  );
};

export default AccountLayout;
