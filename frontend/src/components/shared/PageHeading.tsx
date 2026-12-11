import { ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useDemoStore } from "@/store/demo-store";

const banglaTitles: Record<string, string> = {
  "Your profile": "আপনার প্রোফাইল",
  "Your orders": "আপনার অর্ডার",
  "Your savings": "আপনার সাশ্রয়",
  "Terms & Privacy": "ব্যবহারের শর্ত ও গোপনীয়তা",
  "Confirm your pledge": "আপনার অর্ডার নিশ্চিত করুন",
  "Today's pickup list": "আজকের পণ্য সংগ্রহ",
  "Today's route": "আজকের সরবরাহ পথ",
  "Delivery earnings": "সরবরাহের আয়",
  "Automation inbox": "অটোমেশন ইনবক্স",
  "Wholesaler portal · Demo data": "পাইকারি পোর্টাল · নমুনা তথ্য",
  "Wholesaler verification": "পাইকারি বিক্রেতা যাচাই",
  "Awarded orders": "বরাদ্দ করা অর্ডার",
  "Statements and payouts": "বিবরণী ও পরিশোধ",
  "Supplier insights": "সরবরাহকারীর তথ্য",
  "Admin · AI insights": "প্রশাসন · AI পরামর্শ",
  "Wholesaler verifications": "পাইকারি বিক্রেতা যাচাই",
  "Campaign management": "ক্যাম্পেইন ব্যবস্থাপনা",
  "Problem reports and disputes": "সমস্যা ও অভিযোগ",
  "Catalog and service areas": "পণ্য তালিকা ও সেবার এলাকা",
  "Notifications": "বিজ্ঞপ্তি",
  "Suggest a product": "পণ্যের প্রস্তাব দিন",
  "Frequently asked questions": "সচরাচর জিজ্ঞাসা",
};

export function PageHeading({ title, subtitle, className }: { title: string; subtitle?: string; className?: string }) {
  const t = useTranslations();
  const locale = useDemoStore((state) => state.locale);
  return <div className={`screen-header${className ? ` ${className}` : ""}`}>
    <div>
      <p className="eyebrow" style={{ color: "inherit", margin: 0 }}>{t("illustrative")}</p>
      <h1 style={{ margin: 0, fontSize: 22 }}>{locale === "bn" ? banglaTitles[title] ?? title : title}</h1>
      {subtitle && <p style={{ margin: 0, opacity: .9 }}>{subtitle}</p>}
    </div>
    <ShieldCheck size={24} aria-hidden="true" />
  </div>;
}
