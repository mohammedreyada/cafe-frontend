export default function PrintReceipt({ order }) {
  if (!order) return null;

  return (
    // تم إزالة className="hidden" من هنا
    <div id="printable-receipt">
      <div className="text-center mb-2">
        <h1 className="text-xl font-bold">Restaurant & Café</h1>
        <p className="text-xs">Tel: 01000000000</p>
        <p className="text-xs">Cairo, Egypt</p>
      </div>
      
      <div className="border-t border-b border-dashed border-black py-1 my-2 text-xs">
        <p>Order ID: #{order._id?.substring(0, 8)}</p>
        <p>Date: {new Date().toLocaleString()}</p>
        <p>{order.notes}</p>
      </div>

      <table className="w-full text-xs my-2">
        <thead>
          <tr className="border-b border-dashed border-black">
            <th className="text-left pb-1">Item</th>
            <th className="text-center pb-1">Qty</th>
            <th className="text-right pb-1">Price</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item, idx) => (
            <tr key={idx}>
              <td className="text-left">{item.name}</td>
              <td className="text-center">{item.quantity}x</td>
              <td className="text-right">{item.price * item.quantity} EGP</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="border-t border-dashed border-black mt-2 pt-2 text-sm font-bold flex justify-between">
        <span>TOTAL</span>
        <span>{order.totalPrice} EGP</span>
      </div>

      <div className="text-center mt-4 text-xs">
        <p>Thank you for visiting!</p>
        <p>🌱 See you again soon 🌱</p>
      </div>
    </div>
  );
}