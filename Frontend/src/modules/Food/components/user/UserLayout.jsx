import { Outlet, useLocation, useNavigate } from "react-router-dom"
import { useEffect, useState, createContext, useContext } from "react"
import { ProfileProvider } from "@food/context/ProfileContext"
import { CartProvider } from "@food/context/CartContext"
import { OrdersProvider } from "@food/context/OrdersContext"
import SearchOverlay from "./SearchOverlay"
import BottomNavigation from "./BottomNavigation"
import DesktopNavbar from "./DesktopNavbar"
import { UserNotificationProvider } from "@food/context/UserNotificationContext"
import AppIntroSplash from "./AppIntroSplash"
import { LocationProvider } from "@food/context/LocationProvider"
import { useAppLocation } from "@food/hooks/useAppLocation"
import LocationGuard from "./LocationGuard"
import TiffinFloatingTrackingCard from "./TiffinFloatingTrackingCard"

const debugWarn = (...args) => {}

const SearchOverlayContext = createContext({
  isSearchOpen: false,
  searchValue: "",
  setSearchValue: () => { debugWarn("SearchOverlayProvider not available") },
  openSearch: () => { debugWarn("SearchOverlayProvider not available") },
  closeSearch: () => {},
})

export function useSearchOverlay() {
  return useContext(SearchOverlayContext)
}

function SearchOverlayProvider({ children }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchValue, setSearchValue] = useState("")

  const openSearch = () => setIsSearchOpen(true)
  const closeSearch = () => {
    setIsSearchOpen(false)
    setSearchValue("")
  }

  return (
    <SearchOverlayContext.Provider value={{ isSearchOpen, searchValue, setSearchValue, openSearch, closeSearch }}>
      {children}
      {isSearchOpen && (
        <SearchOverlay
          isOpen={isSearchOpen}
          onClose={closeSearch}
          searchValue={searchValue}
          onSearchChange={setSearchValue}
        />
      )}
    </SearchOverlayContext.Provider>
  )
}

const LocationSelectorContext = createContext({
  isLocationSelectorOpen: false,
  openLocationSelector: () => { debugWarn("LocationSelectorProvider not available") },
  closeLocationSelector: () => {},
})

export function useLocationSelector() {
  const context = useContext(LocationSelectorContext)
  if (!context) {
    throw new Error("useLocationSelector must be used within LocationSelectorProvider")
  }
  return context
}

function LocationSelectorProvider({ children }) {
  const navigate = useNavigate()

  const openLocationSelector = () => {
    navigate("/food/user/address-selector")
  }

  const value = {
    isLocationSelectorOpen: false,
    openLocationSelector,
    closeLocationSelector: () => {},
  }

  return (
    <LocationSelectorContext.Provider value={value}>
      {children}
    </LocationSelectorContext.Provider>
  )
}

function UserLayoutShell() {
  const location = useLocation()
  const { isOutOfService, isTiffinServiceable } = useAppLocation()
  // Match Home: only treat the user as fully out of service when they are
  // outside BOTH the restaurant zone and the tiffin zone.
  const isFullyOutOfService = isOutOfService && !isTiffinServiceable

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [location.pathname, location.search, location.hash])

  const path = location.pathname.startsWith("/food")
    ? location.pathname.substring(5) || "/"
    : location.pathname
  const normalizedPath = path.length > 1 ? path.replace(/\/+$/, "") : path

  const isProfileRoot =
    normalizedPath === "/profile" ||
    normalizedPath === "/user/profile"

  const showBottomNav = !isFullyOutOfService && (
    normalizedPath === "/" ||
    normalizedPath === "/user" ||
    normalizedPath === "/dining" ||
    normalizedPath === "/user/dining" ||
    normalizedPath === "/under-250" ||
    normalizedPath === "/user/under-250" ||
    normalizedPath === "/dietbox" ||
    normalizedPath === "/user/dietbox" ||
    normalizedPath === "/diet-box" ||
    normalizedPath === "/user/diet-box" ||
    normalizedPath === "/tiffin" ||
    normalizedPath === "/user/tiffin" ||
    normalizedPath === "/orders" ||
    normalizedPath === "/user/orders" ||
    isProfileRoot ||
    normalizedPath === ""
  )

  const isUnder250 = normalizedPath === "/under-250" || normalizedPath === "/user/under-250"

  return (
    <>
      <div className="hidden md:block">
        {showBottomNav && <DesktopNavbar showLogo={true} />}
      </div>
      <LocationGuard>
        <main className={showBottomNav ? "md:pt-28 lg:pt-32" : ""}>
          <Outlet />
        </main>
      </LocationGuard>
      {showBottomNav && <BottomNavigation />}
      <TiffinFloatingTrackingCard hasBottomNav={showBottomNav} />
    </>
  )
}

export default function UserLayout() {
  const [introFinished, setIntroFinished] = useState(() => {
    return !!(typeof window !== 'undefined' && sessionStorage.getItem("appIntroSeen"))
  })

  return (
    <div className="min-h-screen bg-[#f5f5f5] dark:bg-[#0a0a0a] transition-colors duration-200">
      {!introFinished && (
        <AppIntroSplash onComplete={() => setIntroFinished(true)} />
      )}

      <CartProvider>
        <ProfileProvider>
          <LocationProvider>
            <OrdersProvider>
              <SearchOverlayProvider>
                <LocationSelectorProvider>
                  <UserNotificationProvider>
                    <UserLayoutShell />
                  </UserNotificationProvider>
                </LocationSelectorProvider>
              </SearchOverlayProvider>
            </OrdersProvider>
          </LocationProvider>
        </ProfileProvider>
      </CartProvider>
    </div>
  )
}
