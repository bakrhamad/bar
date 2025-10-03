import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Products from './pages/Products';
import Inventory from './pages/Inventory';
import Sales from './pages/Sales';
import Purchases from './pages/Purchases';
import Journal from './pages/Journal';

export default function App(){
  return (
    <BrowserRouter>
      <div style={{fontFamily: 'sans-serif', direction: 'rtl'}}>
        <header style={{background:'#0ea5a4', color:'#fff', padding:12}}>
          <div style={{maxWidth:1000, margin:'0 auto', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <h1 style={{fontSize:18, fontWeight:700}}>نظام المحاسبة والمخزن — MVP</h1>
            <nav>
              <Link style={{color:'#fff', marginLeft:10}} to="/">المنتجات</Link>
              <Link style={{color:'#fff', marginLeft:10}} to="/inventory">المخزون</Link>
              <Link style={{color:'#fff', marginLeft:10}} to="/sales">المبيعات</Link>
              <Link style={{color:'#fff', marginLeft:10}} to="/purchases">المشتريات</Link>
              <Link style={{color:'#fff', marginLeft:10}} to="/journal">القيود</Link>
            </nav>
          </div>
        </header>
        <main style={{maxWidth:1000, margin:'20px auto', padding:10}}>
          <Routes>
            <Route path="/" element={<Products/>} />
            <Route path="/inventory" element={<Inventory/>} />
            <Route path="/sales" element={<Sales/>} />
            <Route path="/purchases" element={<Purchases/>} />
            <Route path="/journal" element={<Journal/>} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
