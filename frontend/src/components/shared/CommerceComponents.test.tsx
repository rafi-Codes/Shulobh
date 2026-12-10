import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import bn from "@/messages/bn.json";
import en from "@/messages/en.json";
import { resetDemo, useDemoStore } from "@/store/demo-store";
import {
  CostBreakdown,
  GroupPurchaseCard,
  PaymentTypeBadge,
  PriceCompare,
} from "@/components/shared/CommerceComponents";
import {
  DeliveryCodeDisplay,
  EmptyState,
  SavingsBadge,
  Skeleton,
  StatusTimeline,
  Toast,
} from "@/components/shared/FeedbackComponents";
import { DeliveryCodeInput, OtpInput, QuantityStepper } from "@/components/shared/InputComponents";
import "@/app/globals.css";

function renderEnglish(element: ReactElement) {
  useDemoStore.getState().setLocale("en");
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      {element}
    </NextIntlClientProvider>,
  );
}

function renderBangla(element: ReactElement) {
  useDemoStore.getState().setLocale("bn");
  return render(
    <NextIntlClientProvider locale="bn" messages={bn}>
      {element}
    </NextIntlClientProvider>,
  );
}

describe("shared commerce components", () => {
  afterEach(() => resetDemo());

  it("shows a bilingual-ready campaign card with accessible buffer progress", () => {
    renderEnglish(
      <GroupPurchaseCard
        artwork={<div role="img" aria-label="Soybean oil product illustration" />}
        href="/campaigns/demo"
        productName="Soybean oil"
        brand="Demo Sun"
        packSize="5 L bottle"
        retailPricePaisa={90000}
        ceilingPricePaisa={80000}
        referenceSource="TCB"
        referenceAsOf="2026-12-06"
        confirmedUnits={40}
        waitlistedUnits={5}
        moq={50}
        waitlistBufferPct={110}
        closeDate="6 Dec"
        timeLeft="2 hours"
        perishable={false}
      />,
    );
    expect(screen.getByText("Illustrative demo data")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Soybean oil product illustration" })).toBeInTheDocument();
    expect(screen.getByText("Save ৳ 100 per unit")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuemax", "55");
    expect(screen.getByText("80% of MOQ · Closes 6 Dec")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Join" })).toHaveAttribute("href", "/campaigns/demo");
    expect(screen.getByText("Non-perishable")).toBeInTheDocument();
  });

  it("uses domain helpers for the complete cost breakdown and price comparison", () => {
    renderEnglish(
      <>
        <CostBreakdown
          unitPricePaisa={80500}
          quantity={2}
          deliverySharePaisa={4000}
          platformFeePaisa={1000}
          retailPricePaisa={90000}
        />
        <PriceCompare
          retailPricePaisa={90000}
          shulobhPricePaisa={80500}
          source="DAM"
          asOf="2026-12-06"
        />
      </>,
    );
    expect(screen.getByText("৳ 1,660")).toBeInTheDocument();
    expect(screen.getByText("Net savings after delivery and fees: ৳ 140")).toBeInTheDocument();
    expect(screen.getByText("Save ৳ 95 per unit")).toBeInTheDocument();
  });

  it("exposes payment type and quantity limits with labeled controls", () => {
    const onChange = vi.fn();
    renderEnglish(
      <>
        <PaymentTypeBadge type="perishable" />
        <QuantityStepper value={2} max={2} onChange={onChange} />
      </>,
    );
    expect(screen.getByText("Pre-Pay Perishable")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Increase quantity" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Decrease quantity" }));
    expect(onChange).toHaveBeenCalledWith(1);
  });

  it("animates quantity changes while keeping the selected amount announced", () => {
    const onChange = vi.fn();
    const view = renderEnglish(
      <QuantityStepper value={1} max={2} onChange={onChange} />,
    );
    const increaseButton = view.container.querySelector(".quantity-stepper button:last-of-type");
    if (!increaseButton) throw new Error("Quantity increase button was not rendered.");
    fireEvent.click(increaseButton);
    expect(onChange).toHaveBeenCalledWith(2);
    view.rerender(
      <NextIntlClientProvider locale="en" messages={en}>
        <QuantityStepper value={2} max={2} onChange={onChange} />
      </NextIntlClientProvider>,
    );
    const output = view.container.querySelector("output[aria-label='Selected quantity']");
    if (!output) throw new Error("Selected quantity output was not rendered.");
    expect(output).toHaveTextContent("2");
    expect(output.querySelector(".quantity-value-change")).toHaveTextContent("2");
  });

  it("keeps the delivery code hidden until out for delivery and shows its meaning then", () => {
    const { rerender } = renderEnglish(
      <DeliveryCodeDisplay code="4729" status="delivered" />,
    );
    expect(screen.queryByText("4729")).not.toBeInTheDocument();
    rerender(
      <NextIntlClientProvider locale="en" messages={en}>
        <DeliveryCodeDisplay code="4729" status="out_for_delivery" />
      </NextIntlClientProvider>,
    );
    expect(screen.getByText("Sharing confirms the factory-sealed package arrived intact and its expiry was checked.")).toBeInTheDocument();
    expect(document.querySelectorAll(".delivery-code-display .code-box")).toHaveLength(4);
  });

  it("accepts pasted four-digit codes and renders the six-digit OTP input", () => {
    const onDeliveryCode = vi.fn();
    const onOtp = vi.fn();
    renderEnglish(
      <>
        <DeliveryCodeInput value="" onChange={onDeliveryCode} />
        <OtpInput value="123456" onChange={onOtp} />
      </>,
    );
    const inputs = screen.getAllByRole("textbox");
    expect(inputs).toHaveLength(10);
    fireEvent.paste(inputs[0], {
      clipboardData: { getData: () => "4729" },
    });
    expect(onDeliveryCode).toHaveBeenCalledWith("4729");
    expect(inputs[3]).toHaveFocus();
  });

  it("labels each stage in the six-step timeline", () => {
    renderEnglish(<StatusTimeline currentStage="bidding" />);
    const timeline = screen.getByRole("list", { name: "Purchase and delivery status" });
    expect(timeline.querySelectorAll("li")).toHaveLength(6);
    expect(screen.getByRole("button", { name: "Sealed bidding · Current" })).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("button", { name: "Out for delivery · Upcoming" })).toBeInTheDocument();
  });

  it("uses localized labels for completed and current stages", () => {
    renderBangla(<StatusTimeline currentStage="lockIn" />);
    expect(screen.getByRole("button", { name: "অঙ্গীকার সংগ্রহ · সম্পন্ন" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "পরিবর্তনের শেষ সময় · বর্তমান" })).toHaveAttribute("aria-current", "step");
  });

  it("uses Bangla labels and Bangla numerals when the locale is Bangla", () => {
    renderBangla(<QuantityStepper value={1} max={2} onChange={() => undefined} />);
    expect(screen.getByText("সীমা: ১–২টি")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "পরিমাণ বাড়ান" })).toBeEnabled();
  });

  it("announces empty, loading, savings, and dismissible toast states", () => {
    const onDismiss = vi.fn();
    renderEnglish(
      <>
        <EmptyState
          title="No orders"
          description="Your orders will appear here."
          action={<button type="button">Browse</button>}
        />
        <Skeleton lines={2} />
        <SavingsBadge amountPaisa={9500} />
        <Toast message="Saved in the demo." onDismiss={onDismiss} />
      </>,
    );
    expect(screen.getByText("No orders")).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Loading content" })).toBeInTheDocument();
    expect(screen.getByText("Savings:")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss notification" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});
