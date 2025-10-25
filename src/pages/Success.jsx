import React from 'react';
import { Link } from 'react-router-dom';

export default function Success() {
  return (
    <div style={{ textAlign: 'center', padding: '50px' }}>
      <h1>🎉 Payment Successful!</h1>
      <p>Thank you for your purchase. Your order has been processed.</p>
      <Link to="/"><button>Continue Shopping</button></Link>
    </div>
  );
}
