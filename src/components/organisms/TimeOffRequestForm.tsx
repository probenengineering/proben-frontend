"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/atoms";
import {
  Breadcrumb,
  FileUploadField,
  FormSelectField,
  FormTextAreaField,
  FormTextField,
  NoticeBanner,
  RequestSummary,
  StickyActionBar,
} from "@/components/molecules";
import { type TimeOffFormSetup, useTimeOffForm } from "@/hooks/useTimeOffForm";
import { fullRange, LEAVE_TYPES, shortDate, TIME_OFF_STATUS } from "@/lib/time-off";
import { showActionToast, showToast } from "@/lib/toast";

// Request time off (Figma A2 126:27427, errors A3 126:27489): breadcrumb; "Request details"
// (Semi Bold 16/23) with the overlap warning, Leave type, Start / End date (16px apart), Reason
// ("Optional.") and the supporting document box, 16px gaps, 32px from the summary; the Request
// summary column; the action bar ("Fields marked * are required.", Cancel, Submit request).
// Submit sends POST /time-off and opens the list with the new request highlighted and "Request
// submitted. You can track its status here. View request" (A4). The API takes no attachments yet,
// so picking a document says so. Phones: one column, the summary under the fields.
export type TimeOffRequestFormProps = TimeOffFormSetup;

export function TimeOffRequestForm(props: TimeOffRequestFormProps) {
  const router = useRouter();
  const form = useTimeOffForm(props);
  const overlap = form.overlap;

  const submit = async () => {
    const { request, error } = await form.submit();
    if (error) return showToast("error", error);
    if (!request) return;
    const at = `/time-off?added=${encodeURIComponent(request.id)}`;
    showActionToast("Request submitted. You can track its status here.", "View request", () =>
      router.push(`${at}&request=${encodeURIComponent(request.id)}`),
    );
    router.push(at);
  };

  return (
    <form
      noValidate
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
        <Breadcrumb
          parent={{ label: "Time off & shift changes", href: "/time-off" }}
          current="Request time off"
        />
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-0">
          <div className="flex min-w-0 flex-1 flex-col gap-4 lg:pr-8">
            <h2 className="type-ui-16-23 font-semibold text-slate-900">Request details</h2>
            {overlap && (
              <NoticeBanner
                tone="warning"
                title={`These dates overlap ${overlap.status === "approved" ? "an approved" : "a pending"} request`}
                message={`${overlap.leaveType ?? "Time off"} · ${fullRange(overlap.start, overlap.end)} · submitted ${shortDate(overlap.submitted).replace(/, \d{4}$/, "")}`}
                action={
                  <Link
                    href={`/time-off?request=${encodeURIComponent(overlap.id)}`}
                    className="hover:underline"
                    aria-label={`View the ${TIME_OFF_STATUS[overlap.status].label.toLowerCase()} request`}
                  >
                    View request
                  </Link>
                }
              />
            )}
            <FormSelectField
              label="Leave type"
              required
              placeholder="Choose a leave type"
              options={[...LEAVE_TYPES]}
              value={form.leaveType}
              onChange={form.setLeaveType}
              helper="Types set by your organization."
              error={form.errors.get("leaveType")}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormTextField
                label="Start date"
                required
                type="date"
                min={props.today}
                value={form.start}
                onChange={form.setStart}
                error={form.errors.get("start")}
              />
              <FormTextField
                label="End date"
                required
                type="date"
                min={form.start || props.today}
                value={form.end}
                onChange={form.setEnd}
                error={form.errors.get("end")}
              />
            </div>
            <FormTextAreaField
              label="Reason"
              value={form.reason}
              onChange={form.setReason}
              placeholder="Add a note for your manager"
              helper="Optional."
            />
            <FileUploadField
              files={[]}
              multiple={false}
              onChange={() => showToast("error", "Supporting documents can’t be attached yet.")}
              title="Attach a supporting document"
              hint={`Optional${form.type ? ` for ${form.type.toLowerCase()}` : ""}. PDF, JPG or PNG up to 10 MB.`}
            />
          </div>
          <RequestSummary
            rows={form.summary}
            note="Your manager reviews this request. Nothing changes on your schedule until it’s approved."
          />
        </div>
      </div>
      <StickyActionBar note="Fields marked * are required.">
        <Button
          variant="ghost"
          size="pill-lg"
          render={<Link href="/time-off" />}
          nativeButton={false}
        >
          Cancel
        </Button>
        <Button type="submit" variant="green" size="pill-lg" disabled={form.busy}>
          {form.busy ? "Submitting…" : "Submit request"}
        </Button>
      </StickyActionBar>
    </form>
  );
}
