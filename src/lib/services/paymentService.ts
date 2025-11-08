/**
 * Payment Service
 * Handles payment processing, order details management, and payment gateway integration
 * Replaces Angular PaymentService
 */
import apiClient from "@/lib/api/client";

// Use relative URL for Next.js rewrites (proxies to external API)
const API_BASE_URL = "/api0";
const API1_BASE_URL = "/api1";

export interface PaymentOrderDetails {
  orderID: number | null;
  description: string;
  amount: number;
  nbItems: number;
  freight: number;
  reference: string;
  details: any[];
}

export interface PaymentToken {
  id: string;
  card: {
    id: string;
    name: string;
  };
  paymentStatus: string;
}

export interface CardDetails {
  number: string;
  expiryMonth: string;
  expiryYear: string;
  cvc: string;
  name?: string;
}

class PaymentService {
  private paymentDescription: string = "";
  private amount: number = 0;
  private orderID: number | null = null;
  private reference: string = "";
  private nbItems: number = 0;
  private freight: number = 0;
  private details: any[] = [];

  /**
   * Set order details for payment
   */
  setOrderDetails(
    orderID: number,
    orderNo: string,
    nbItems: number,
    amount: number,
    username1: string,
    username2: string,
    phone: string,
    country: string,
    shippingFees: number,
    details: any[]
  ): void {
    this.orderID = orderID;
    this.paymentDescription = `Order Nr CO${orderNo + orderID} / ${nbItems} items, from customer ${username1} ${username2} - Phone ${phone} - Country ${country}`;
    this.amount = amount;
    this.nbItems = nbItems;
    this.freight = shippingFees;
    this.reference = `CO${orderNo + orderID}`;
    this.details = details;
  }

  /**
   * Get order details for payment
   */
  getOrderDetails(): PaymentOrderDetails {
    return {
      orderID: this.orderID,
      description: this.paymentDescription,
      amount: this.amount,
      nbItems: this.nbItems,
      freight: this.freight,
      reference: this.reference,
      details: this.details,
    };
  }

  /**
   * Reset order details
   */
  resetOrderDetails(): void {
    this.orderID = null;
    this.paymentDescription = "";
    this.amount = 0;
    this.reference = "";
    this.freight = 0;
    this.nbItems = 0;
    this.details = [];
  }

  /**
   * Create card token and process payment (Simplify)
   */
  async createCardTokenAndPayment(cardDetails: CardDetails): Promise<any> {
    try {
      const data = {
        reference: this.reference,
        description: this.paymentDescription,
        amount: this.amount,
        card: cardDetails,
      };

      const response = await apiClient.post(`${API1_BASE_URL}/payment-request`, data);
      return response.data;
    } catch (error: any) {
      console.error("Create card token and payment error:", error);
      throw error;
    }
  }

  /**
   * Create order token for debit payment
   */
  async createOrderToken(tokenData: any): Promise<any> {
    try {
      const response = await apiClient.post(`${API_BASE_URL}/new-order-token`, tokenData);
      return response.data;
    } catch (error: any) {
      console.error("Create order token error:", error);
      throw error;
    }
  }

  /**
   * Get order token by PUN
   */
  async getOrderToken(pun: string): Promise<any> {
    try {
      const response = await apiClient.get(`${API_BASE_URL}/order-token/${pun}`);
      return response.data;
    } catch (error: any) {
      console.error("Get order token error:", error);
      throw error;
    }
  }

  /**
   * Get debit payment by PUN
   */
  async debitPayByPun(pun: string): Promise<any> {
    try {
      const response = await apiClient.get(`${API_BASE_URL}/debit-pay/${pun}`);
      return response.data;
    } catch (error: any) {
      console.error("Debit pay by PUN error:", error);
      throw error;
    }
  }

  /**
   * Get debit payment inquiry by PUN
   */
  async debitPaymentByPun(pun: string): Promise<any> {
    try {
      const response = await apiClient.get(`${API_BASE_URL}/debit-payment/${pun}`);
      return response.data;
    } catch (error: any) {
      console.error("Debit payment by PUN error:", error);
      throw error;
    }
  }

  /**
   * Update order with payment token
   */
  async updateOrderWithPayment(orderId: string, paymentToken: PaymentToken): Promise<any> {
    try {
      const update = {
        id: orderId,
        qnb_payment_id: paymentToken.id,
        qnb_card_id: paymentToken.card.id,
        qnb_card_holder: paymentToken.card.name,
        qnb_payment_status: paymentToken.paymentStatus,
        server1_order_status_id: 2, // Confirmed
        server1_payment_status_id: 2, // Paid
      };

      const response = await apiClient.post(`${API1_BASE_URL}/customer-order-update`, update);
      return response.data;
    } catch (error: any) {
      console.error("Update order with payment error:", error);
      throw error;
    }
  }

  /**
   * Add order history
   */
  async addOrderHistory(historyModel: any): Promise<any> {
    try {
      const response = await apiClient.post(`${API1_BASE_URL}/customer-order-history-create`, historyModel);
      return response.data;
    } catch (error: any) {
      console.error("Add order history error:", error);
      throw error;
    }
  }

  /**
   * Generate PUN (Payment Unique Number) from order
   */
  generatePUN(orderNo: string, orderId: string): string {
    return `CO${orderNo + orderId}`;
  }

  /**
   * Encode PUN for URL
   */
  encodePUN(pun: string, key: string): string {
    let encodedValue = "";
    const queryString = `pun=${pun}`;

    for (let i = 0; i < queryString.length; i++) {
      const charCode = queryString.charCodeAt(i);
      const keyChar = key.charCodeAt(i % key.length);
      const encodedChar = (charCode ^ keyChar).toString(16).padStart(2, "0");
      encodedValue += encodedChar;
    }

    return encodedValue;
  }

  /**
   * Decode PUN from URL
   */
  decodePUN(encodedValue: string, key: string): string {
    let decodedValue = "";
    let queryString = "";

    for (let i = 0; i < encodedValue.length; i += 2) {
      const hex = encodedValue.substr(i, 2);
      const charCode = parseInt(hex, 16);
      const keyChar = key.charCodeAt((i / 2) % key.length);
      const decodedChar = String.fromCharCode(charCode ^ keyChar);
      queryString += decodedChar;
    }

    // Extract PUN from query string
    const match = queryString.match(/pun=(.+)/);
    return match ? match[1] : "";
  }

  /**
   * Get credit payment parameters
   */
  getCreditParams(order: any, scKey: string, inApp: boolean) {
    const amount: number = +order.totalWItax * 100;
    const username: string = order.firstname + " " + order.lastname;
    const reference: string = `CO${order.orderNo + order.id}`;
    const description: string = `Order No. ${reference} / ${order.nb_items} items, from customer ${username} - Phone ${order.telephone}`;

    return {
      description,
      reference,
      amount,
      scKey,
      inApp,
      paymentTitle: "Chic & Shop Qatar Customer Order",
    };
  }

  /**
   * Get debit payment URL
   */
  getDebitPayUrl(order: any, baseUrl: string): string {
    const amount: number = +order.totalWItax * 100;
    const pun: string = `CO${order.orderNo + order.id}`;
    const description: string = `Your order from CHIC AND SHOP QATAR`;

    const params = new URLSearchParams({
      description,
      pun,
      amount: amount.toString(),
      quantity: order.nb_items.toString(),
    });

    return `${baseUrl}?${params.toString()}`;
  }

  /**
   * Get QPay form data
   */
  async qpayForm(data: any): Promise<any> {
    try {
      const response = await apiClient.post(`${API_BASE_URL}/qpay-form`, data);
      return response.data;
    } catch (error: any) {
      console.error("QPay form error:", error);
      throw error;
    }
  }
}

export const paymentService = new PaymentService();

