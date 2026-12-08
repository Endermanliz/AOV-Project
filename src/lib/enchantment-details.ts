/**
 * Verified Vietnamese effect descriptions and cooldowns for Liên Quân Mobile enchantments
 * used as enrichment whenever upstream JSON leaves description empty.
 */
export const ENCHANTMENT_DETAILS: Record<
  string,
  { effect: string; cooldown?: string }
> = {
  // Thành Khởi Nguyên
  "qua-cau-bang-suong": {
    cooldown: "1 lần/trận",
    effect:
      "Sau phút thứ 4 của trận đấu nhận trang bị kích hoạt Quả Cầu Băng Sương (dùng 1 lần): miễn toàn bộ sát thương và hiệu ứng trong thời gian ngắn nhưng không thể di chuyển hay tung chiêu, kết thúc nhận thêm lá chắn.",
  },
  "sieu-hoi-mau": {
    cooldown: "Phép bổ trợ",
    effect:
      "Thay thế phép bổ trợ Hồi Máu thành Siêu Hồi Máu: khi kích hoạt lập tức hồi lượng lớn máu và năng lượng cho bản thân, giúp trụ đường và trao đổi chiêu thức tốt hơn.",
  },
  "mat-ngu": {
    cooldown: "Bị động",
    effect:
      "Giảm 15% thời gian hồi chiêu của Phép bổ trợ (như Tốc Biến, Bộc Phá, Thanh Tẩy...). Với Trừng Trị sẽ rút ngắn thời gian tích lũy lượt sử dụng.",
  },
  "uy-ap": {
    cooldown: "Bị động",
    effect:
      "Kết liễu lính thấp máu nhanh hơn; khi tích lũy đủ 10 lần hạ lính kích hoạt hiệu ứng sẽ nhận ngay 200 vàng và làm mới chu kỳ (không áp dụng cho xe công thành và lính siêu cấp).",
  },
  "tho-san": {
    cooldown: "Tối đa 6 tầng",
    effect:
      "Vào trận nhận sẵn 1 cộng dồn; mỗi lần hạ hoặc phụ hạ một tướng địch khác nhau nhận thêm 1 cộng dồn (tối đa 6). Mỗi cộng dồn tăng thêm 8 công vật lý và 12 công phép.",
  },
  "chuyen-sinh": {
    cooldown: "240s",
    effect:
      "Phù hiệu cao cấp cho phép tướng bị hạ gục hồi sinh ngay lập tức tại Tế Đàn (bỏ qua thời gian đếm số), giúp đảo ngược thế trận ở giai đoạn cuối game.",
  },
  "luyen-kim": {
    cooldown: "20s/tầng",
    effect:
      "Mỗi 20 giây tích 1 cộng dồn (tối đa 3). Đánh thường hoặc tung chiêu trúng tướng địch hay trụ sẽ tiêu hao 1 cộng dồn để nhận thêm 16 vàng (tối đa 800 vàng mỗi trận).",
  },

  // Tháp Quang Minh
  "tuong-phan": {
    cooldown: "Bị động",
    effect:
      "Tăng thêm sát thương gây ra lên tướng địch nhưng đồng thời bản thân cũng phải chịu thêm một lượng sát thương nhỏ — phù hợp cho pháp sư và xạ thủ đứng tuyến sau cấu rỉa.",
  },
  "sung-man": {
    cooldown: "Bị động",
    effect:
      "Khi tung chiêu hoặc đánh thường trúng tướng địch giúp hồi lại một phần năng lượng đã mất, hỗ trợ các tướng tốn mana trụ đường liên tục.",
  },
  "thanh-chau": {
    cooldown: "Bị động",
    effect:
      "Giảm thời gian hồi chiêu cuối (Ultimate), rất hữu ích cho những vị tướng phụ thuộc nhiều vào chiêu cuối để mở giao tranh hoặc dồn sát thương.",
  },
  "xuyen-tam": {
    cooldown: "Bị động",
    effect:
      "Tăng chỉ số xuyên giáp và xuyên giáp phép, tối ưu lượng sát thương đầu và giữa trận trước khi đối thủ kịp lên trang bị phòng ngự.",
  },
  "bi-quyet": {
    cooldown: "Bị động",
    effect:
      "Gia tăng tỷ lệ chí mạng hoặc công phép cộng thêm tỷ lệ thuận theo trang bị đang sở hữu, tăng mạnh sức mạnh cho chủ lực về cuối trận.",
  },
  "thanh-thuan": {
    cooldown: "30s",
    effect:
      "Khi chịu sát thương lớn trong thời gian ngắn hoặc máu xuống thấp, kích hoạt lớp lá chắn hấp thụ sát thương đồng thời tăng mạnh khả năng hút máu phép trong thời gian ngắn.",
  },
  "than-quang": {
    cooldown: "15s",
    effect:
      "Đòn đánh thường hoặc chiêu thức trúng tướng địch sẽ giáng sấm sét gây thêm sát thương bùng nổ diện hẹp, tăng khả năng sốc sát thương.",
  },
  "tinh-linh": {
    cooldown: "Bị động",
    effect:
      "Mỗi 3 đòn đánh thường trúng đích sẽ triệu hồi Tinh Linh hỗ trợ tấn công mục tiêu xung quanh, gây sát thương kèm theo theo nhịp đánh.",
  },

  // Vực Hỗn Mang
  "ma-hoa": {
    cooldown: "Bị động",
    effect:
      "Đánh thường hoặc tung chiêu trúng tướng địch gây thêm sát thương phép cộng thêm, tăng áp lực trao đổi chiêu thức đầu trận.",
  },
  "du-anh": {
    cooldown: "4s",
    effect:
      "Mỗi lần sử dụng chiêu thức lướt hoặc vượt địa hình sẽ tích cộng dồn giúp đòn đánh hoặc pha lao vào tiếp theo gây thêm sát thương vật lý / xuyên giáp.",
  },
  "hap-huyet": {
    cooldown: "Bị động",
    effect:
      "Khi hạ gục hoặc phụ hạ tướng địch sẽ được hồi lại ngay một phần máu đã mất và năng lượng, giúp đấu sĩ/sát thủ cò quay liên tục trong giao tranh.",
  },
  "co-thu": {
    cooldown: "Bị động",
    effect:
      "Nhận thêm chỉ số kháng hiệu ứng khống chế, giảm thời gian bị choáng/trói/làm chậm khi lao vào đội hình địch.",
  },
  "cuong-cong": {
    cooldown: "Bị động",
    effect:
      "Cung cấp thêm lượng công vật lý và công phép cộng thẳng để gia tăng sát thương cho kỹ năng và đòn đánh.",
  },
  "ma-tinh": {
    cooldown: "30s",
    effect:
      "Sau khi kích hoạt chiêu cuối, lập tức giảm mạnh thời gian hồi các chiêu thức còn lại và tăng giảm hồi chiêu trong thời gian ngắn, cho phép xả combo liên hoàn.",
  },
  "ma-chu": {
    cooldown: "15s",
    effect:
      "Đánh thường hoặc tung chiêu trúng tướng địch đủ 3 lần trong thời gian ngắn sẽ kích hoạt ấn nổ Ma Chú gây sát thương phép bùng nổ.",
  },
  "dau-khi": {
    cooldown: "Bị động",
    effect:
      "Tấn công tướng địch giúp tích lũy cộng dồn Đấu Khí; khi đạt đủ mốc tối đa sẽ hồi máu theo sát thương và nhận thêm xuyên giáp / xuyên giáp phép.",
  },

  // Rừng Nguyên Sinh
  "canh-gac": {
    cooldown: "Bị động",
    effect:
      "Khi đứng gần trụ đồng minh hoặc trụ địch (phạm vi 6m), nhận thêm 15% kháng hiệu ứng và 10% miễn thương, hỗ trợ thủ trụ hoặc băng trụ an toàn hơn.",
  },
  "am-kich": {
    cooldown: "10s",
    effect:
      "Ở trong bụi cỏ, đòn đánh thường tiếp theo gây thêm 4% sát thương chuẩn theo máu mục tiêu; hiệu ứng duy trì thêm 4 giây sau khi rời bụi.",
  },
  "nhay-ben": {
    cooldown: "Bị động",
    effect:
      "Khi di chuyển trên khu vực sông nhận thêm 10 tốc chạy và hồi thêm 20 máu cùng 10 năng lượng mỗi 5 giây, rất hợp cho trợ thủ/đi rừng đảo đường.",
  },
  "sinh-ton": {
    cooldown: "Tối đa 100 tầng",
    effect:
      "Khi lính hoặc quái rừng bị hạ gục ở gần, nhận cộng dồn tăng vĩnh viễn máu tối đa (lính +1 tầng = 8 máu, quái nhỏ +2 tầng, quái to +3 tầng; tối đa 100 tầng).",
  },
  "bom-mau": {
    cooldown: "Bị động",
    effect:
      "Tăng 10% hiệu quả hồi máu và tạo lá chắn của bản thân (tính cả trang bị và phép bổ trợ); tăng thêm 10% nếu mục tiêu đang dưới 50% máu.",
  },
  "du-hiep": {
    cooldown: "Bị động",
    effect:
      "Phù hiệu phòng ngự và hỗ trợ di chuyển dành cho trợ thủ/đỡ đòn, tăng khả năng bảo kê và chống chịu khi đi cùng đồng đội.",
  },
  "moc-giap": {
    cooldown: "15s",
    effect:
      "Chịu sát thương liên tiếp từ kẻ địch sẽ kích hoạt sóng xung kích xung quanh bản thân, gây sát thương theo phần trăm máu và làm chậm mục tiêu.",
  },
  "troi-buoc": {
    cooldown: "Bị động",
    effect:
      "Tung chiêu khống chế cứng trúng tướng địch sẽ thiêu đốt mục tiêu trong 3 giây (gây 2% máu tối đa thành sát thương phép mỗi 0.5s) và giảm 33–75 giáp phép của nạn nhân.",
  },
};

function normalizeKey(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Enriches an enchantment's effect & cooldown if the imported source has a placeholder description.
 */
export function resolveEnchantmentDetails(
  name: string,
  currentEffect: string,
  currentCooldown: string
): { effect: string; cooldown: string } {
  const isPlaceholder =
    !currentEffect ||
    currentEffect.trim() === "" ||
    currentEffect.startsWith("Phù hiệu cấp ");

  const entry = ENCHANTMENT_DETAILS[normalizeKey(name)];
  if (!entry) {
    return { effect: currentEffect, cooldown: currentCooldown };
  }

  return {
    effect: isPlaceholder ? entry.effect : currentEffect,
    cooldown:
      currentCooldown === "0s" && entry.cooldown
        ? entry.cooldown
        : currentCooldown,
  };
}
