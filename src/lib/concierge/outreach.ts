import { ParsedVendorReplySchema, type ParsedVendorReply } from "@/lib/schemas";

export interface DraftBookingMessageInput {
  vendorNameZh: string;
  vendorNameEn: string;
  checkInDate: string;
  checkOutDate: string;
  partySize: number;
  roomPreferences: string;
  specialRequests?: string | null;
  fulfillmentChannel: "licensed_partner" | "pay_at_property_hold";
  nationality: string;
  referenceCode: string;
}

/**
 * Generates a polite, copy-ready Simplified Chinese WeChat booking/hold message
 * plus an English mirror for operator review (never sent automatically).
 */
export function generateMandarinBookingDraft(input: DraftBookingMessageInput): {
  draft_zh: string;
  draft_en: string;
} {
  const paymentNoteZh =
    input.fulfillmentChannel === "pay_at_property_hold"
      ? "客人计划【到店付款（支付宝/现金）】，请问可否协助预留房间？"
      : "本次预订将通过【持牌入境合作社】结算，请问目前合作底价与留房确认方式？";

  const paymentNoteEn =
    input.fulfillmentChannel === "pay_at_property_hold"
      ? "Guest plans to pay at property (Alipay/cash). Could you hold the room?"
      : "Booking will settle via our licensed inbound partner. Could you confirm net rate and hold procedure?";

  const specialZh =
    input.specialRequests && input.specialRequests.trim().length > 0
      ? `\n- 特别备注：${input.specialRequests.trim()}`
      : "";

  const specialEn =
    input.specialRequests && input.specialRequests.trim().length > 0
      ? `\n- Special notes: ${input.specialRequests.trim()}`
      : "";

  const draft_zh = [
    `${input.vendorNameZh} 您好！这里是国际徒步礼宾预订（单号 ${input.referenceCode}），想帮外籍徒步客人查询并预留房间：`,
    `- 入住/退房日期：${input.checkInDate} 至 ${input.checkOutDate}`,
    `- 人数与房型需求：${input.partySize} 位外籍客人（国籍：${input.nationality}），${input.roomPreferences}${specialZh}`,
    `- 关键核验：请确认目前支持【外籍护照办理公安涉外住宿登记】，并告知当晚含早/不含早的净价（元）及最晚留房时间。`,
    `- 结算方式：${paymentNoteZh}`,
    `麻烦方便时回复，非常感谢！`,
  ].join("\n");

  const draft_en = [
    `Hello ${input.vendorNameEn}! International hiking concierge desk (Ref ${input.referenceCode}) checking room availability and hold:`,
    `- Dates: ${input.checkInDate} to ${input.checkOutDate}`,
    `- Guests & Room: ${input.partySize} international guest(s) (Nationality: ${input.nationality}), ${input.roomPreferences}${specialEn}`,
    `- Verification: Please confirm foreign passport police registration is active, your net rate (CNY), and latest hold time.`,
    `- Settlement: ${paymentNoteEn}`,
    `Thank you very much!`,
  ].join("\n");

  return { draft_zh, draft_en };
}

/**
 * Deterministic Mandarin WeChat vendor reply parser.
 * Extracts availability, quoted net rate (CNY), foreign-passport confirmation,
 * hold deadline, and pay-at-property confirmation.
 */
export function parseMandarinVendorReply(rawReplyZh: string): ParsedVendorReply {
  const text = rawReplyZh.trim();

  // 1. Availability
  let availability: ParsedVendorReply["availability"] = "unknown";
  if (/(满房|没房|没有房|已满|无房|订满了)/.test(text)) {
    availability = "unavailable";
  } else if (/(候补|等位|排队)/.test(text)) {
    availability = "waitlist";
  } else if (/(有房|可以安排|已留房|已帮您预留|预留好了|没问题|可以住|有空房)/.test(text)) {
    availability = "available";
  }

  // 2. Quoted net rate in CNY (e.g., "280元", "¥240", "260块", "240一晚")
  let quoted_net_rate_cny: number | null = null;
  const priceMatch =
    text.match(/(?:¥|￥)\s*(\d{2,5})/) ??
    text.match(/(\d{2,5})\s*(?:元|块|rmb|RMB|一晚|\/晚)/);
  if (priceMatch) {
    quoted_net_rate_cny = Number.parseInt(priceMatch[1], 10);
  }

  // 3. Foreign passport acceptance confirmation
  let accepts_foreigners_confirmed: boolean | null = null;
  if (/(不接待外宾|不能登记外宾|无法接待外籍|外宾不行|护照不行)/.test(text)) {
    accepts_foreigners_confirmed = false;
  } else if (/(外宾|外籍|护照).{0,10}(可以|支持|没问题|能登记|正常登记)/.test(text) || /(支持|可以).{0,8}(外宾|护照)/.test(text)) {
    accepts_foreigners_confirmed = true;
  }

  // 4. Hold deadline (e.g., "预留到晚上8点", "保留到20:00")
  const holdMatch = text.match(/(?:预留到|保留到|留房到|最晚)([^，,。.\n]{2,18})/);
  const hold_deadline_note = holdMatch ? holdMatch[0].trim() : null;

  // 5. Pay at property confirmation
  let pay_at_property_confirmed: boolean | null = null;
  if (/(到店付款|前台现付|到店现付|现场支付|到店付)/.test(text)) {
    pay_at_property_confirmed = true;
  } else if (/(需提前全额付款|必须先转全款|不支持到店付)/.test(text)) {
    pay_at_property_confirmed = false;
  }

  const summaryParts: string[] = [];
  summaryParts.push(`Availability: ${availability}`);
  if (quoted_net_rate_cny !== null) summaryParts.push(`Quoted net rate: ¥${quoted_net_rate_cny}`);
  if (accepts_foreigners_confirmed !== null) {
    summaryParts.push(`Foreign passport OK: ${accepts_foreigners_confirmed ? "Yes" : "NO"}`);
  }
  if (hold_deadline_note) summaryParts.push(`Hold: ${hold_deadline_note}`);
  if (pay_at_property_confirmed !== null) {
    summaryParts.push(`Pay-at-property: ${pay_at_property_confirmed ? "Yes" : "No"}`);
  }

  return ParsedVendorReplySchema.parse({
    availability,
    quoted_net_rate_cny,
    accepts_foreigners_confirmed,
    hold_deadline_note,
    pay_at_property_confirmed,
    summary_en: summaryParts.join(" · "),
  });
}
