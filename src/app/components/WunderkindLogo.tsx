import { cn } from "@/app/components/ui/utils"
import type { SVGProps } from "react"

type WunderkindLogoProps = SVGProps<SVGSVGElement> & {
  className?: string
}

export function WunderkindLogo({ className, ...props }: WunderkindLogoProps) {
  return (
    <svg
      width="24"
      height="20"
      viewBox="0 0 40 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      {...props}
    >
      <path
        d="M26.3633 5.73403C26.13 5.20002 25.9442 4.64656 25.8077 4.08004C25.7533 3.85874 25.7197 3.63283 25.7073 3.40527C25.6975 3.17617 25.7329 2.94737 25.8115 2.73196C25.8901 2.51655 26.0104 2.31875 26.1655 2.14987C26.5229 1.80695 27.001 1.61865 27.4963 1.62574V0.605728H14.6284V1.61005C15.1661 1.63055 15.6738 1.86298 16.0407 2.25658C16.5162 2.72745 16.8835 3.29611 17.1172 3.92312L28.7297 31.8871H29.6712L33.4374 22.7855L26.3633 5.73403Z"
        fill="currentColor"
      />
      <path
        d="M0 0.605728V1.61005C0.537691 1.63055 1.04543 1.86298 1.41232 2.25658C1.88777 2.72745 2.2551 3.29611 2.48883 3.92312L14.1013 31.8871H15.0428L18.809 22.7855L9.59752 0.605728H0Z"
        fill="currentColor"
      />
      <path
        d="M35.3332 8.16009C37.5866 8.16009 39.4133 6.33339 39.4133 4.08005C39.4133 1.8267 37.5866 0 35.3332 0C33.0799 0 31.2532 1.8267 31.2532 4.08005C31.2532 6.33339 33.0799 8.16009 35.3332 8.16009Z"
        fill="currentColor"
      />
    </svg>
  )
}
