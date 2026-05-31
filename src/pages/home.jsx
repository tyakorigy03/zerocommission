import React from 'react'
import Navbar from '../components/navbar'
import HeroSection from '../components/hero'
import WhyChooseUs from '../components/WhyChooseUs'
import Categories from '../components/Categories'
import FeaturedListings from '../components/FeaturedListings'
import ProductList from '../components/ProductList'
import PopularCities from '../components/PopularCities'
import HowItWorks from '../components/HowItWorks'
import Footer from '../components/Footer'

export default function Home() {
  return (
    <>
      <Navbar />
      <HeroSection />
      {/* <WhyChooseUs /> */}
      <Categories />
      <FeaturedListings />
      <ProductList />
      <PopularCities />
      <HowItWorks />
      <Footer />
    </>
  )
}
