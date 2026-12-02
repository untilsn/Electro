import type { OrderDetail } from "@/types/order";

/** "Giao đến": người nhận, SĐT, địa chỉ và ghi chú của đơn */
const OrderAddressCard = ({ order }: { order: OrderDetail }) => {
  const { name, phone, addressLine, ward, province } = order.shippingAddress;

  return (
    <section aria-label="Giao đến" className="border border-border bg-white p-5">
      <h3 className="text-lg font-semibold text-gray-800">Giao đến</h3>

      <address className="mt-3 space-y-1 text-sm font-light text-gray-700 not-italic">
        <p className="font-semibold text-gray-800">{name}</p>
        <p>{phone}</p>
        <p>
          {addressLine}, {ward.name}, {province.name}
        </p>
      </address>

      {order.note && (
        <div className="mt-4 border-t border-border pt-3 text-sm">
          <p className="font-light text-gray-500">Ghi chú</p>
          <p className="mt-1 font-light break-words text-gray-700">{order.note}</p>
        </div>
      )}
    </section>
  );
};

export default OrderAddressCard;
