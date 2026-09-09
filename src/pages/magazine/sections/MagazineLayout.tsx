import { Outlet } from "react-router-dom";
import Navbar from "../../../components/navigation/Navbar";
import HeaderComponent from "../../products/HeaderComp";
import Footer from "../../../components/global/Footer";

function MagazineLayout() {
  return (
    <div>
      <Navbar />
      <HeaderComponent
        pricesImage="magazineHeaderImage"
        titlePricesHeader="Tidsskrift"
      />
      <Outlet />
      <Footer />
    </div>
  );
}

export default MagazineLayout;