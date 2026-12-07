import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export type BreadcrumbSegment =
  | {
      label: string;
      href: string;
      current?: false;
    }
  | {
      label: string;
      current: true;
      href?: never;
    };

type Breadcrumb1Props = {
  ariaLabel: string;
  segments: readonly BreadcrumbSegment[];
};

const Breadcrumb1 = ({ ariaLabel, segments }: Breadcrumb1Props) => {
  return (
    <Breadcrumb ariaLabel={ariaLabel}>
      <BreadcrumbList>
        {segments.map((segment, index) => (
          <BreadcrumbItem key={`${segment.label}-${index}`}>
            {"href" in segment && typeof segment.href === "string" ? (
              <BreadcrumbLink href={segment.href}>{segment.label}</BreadcrumbLink>
            ) : (
              <BreadcrumbPage>{segment.label}</BreadcrumbPage>
            )}
            {index < segments.length - 1 ? <BreadcrumbSeparator /> : null}
          </BreadcrumbItem>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export default Breadcrumb1;
