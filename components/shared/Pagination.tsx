import * as React from 'react';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button, ButtonProps } from '../ui/Button';

interface PaginationProps extends React.HTMLAttributes<HTMLElement> {
    totalPages: number;
    currentPage: number;
    onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ totalPages, currentPage, onPageChange, className, ...props }) => {
    const renderPageNumbers = () => {
        const pageNumbers = [];
        const maxPagesToShow = 5;
        const half = Math.floor(maxPagesToShow / 2);

        if (totalPages <= maxPagesToShow + 2) {
            for (let i = 1; i <= totalPages; i++) {
                pageNumbers.push(i);
            }
        } else {
            pageNumbers.push(1);
            if (currentPage > half + 2) {
                pageNumbers.push('...');
            }

            let start = Math.max(2, currentPage - half);
            let end = Math.min(totalPages - 1, currentPage + half);

            if (currentPage <= half + 1) {
                end = maxPagesToShow;
            }
            if (currentPage >= totalPages - half) {
                start = totalPages - maxPagesToShow + 1;
            }

            for (let i = start; i <= end; i++) {
                pageNumbers.push(i);
            }

            if (currentPage < totalPages - half - 1) {
                pageNumbers.push('...');
            }
            pageNumbers.push(totalPages);
        }

        return pageNumbers.map((num, index) =>
            typeof num === 'number' ? (
                <PaginationLink
                    key={`${num}-${index}`}
                    isActive={currentPage === num}
                    onClick={() => onPageChange(num)}
                >
                    {num}
                </PaginationLink>
            ) : (
                <PaginationEllipsis key={`ellipsis-${index}`} />
            )
        );
    };
    
    if (totalPages <= 1) return null;

    return (
        <nav
            role="navigation"
            aria-label="pagination"
            className={cn('mx-auto flex w-full justify-center', className)}
            {...props}
        >
            <ul className="flex flex-row items-center gap-1">
                <PaginationPrevious disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)} />
                {renderPageNumbers()}
                <PaginationNext disabled={currentPage === totalPages} onClick={() => onPageChange(currentPage + 1)} />
            </ul>
        </nav>
    );
};
Pagination.displayName = 'Pagination';

const PaginationLink = ({
  className,
  isActive,
  size = 'icon',
  ...props
//- Fix: Simplified props type to resolve incorrect type inference.
}: ButtonProps & { isActive?: boolean }) => (
  <li>
    <Button
      aria-current={isActive ? 'page' : undefined}
      variant={isActive ? 'default' : 'ghost'}
      size={size}
      className={cn(className, 'rounded-md')}
      {...props}
    />
  </li>
);
PaginationLink.displayName = 'PaginationLink';

const PaginationPrevious = ({ className, ...props }: React.ComponentProps<typeof Button>) => (
    <PaginationLink
        aria-label="Go to previous page"
        size="default"
        className={cn('gap-1 pl-2.5', className)}
        {...props}
    >
        <ChevronLeft className="h-4 w-4" />
        <span>Previous</span>
    </PaginationLink>
);
PaginationPrevious.displayName = 'PaginationPrevious';

const PaginationNext = ({ className, ...props }: React.ComponentProps<typeof Button>) => (
    <PaginationLink
        aria-label="Go to next page"
        size="default"
        className={cn('gap-1 pr-2.5', className)}
        {...props}
    >
        <span>Next</span>
        <ChevronRight className="h-4 w-4" />
    </PaginationLink>
);
PaginationNext.displayName = 'PaginationNext';

const PaginationEllipsis = ({ className, ...props }: React.ComponentProps<'span'>) => (
    <li aria-hidden>
        <span className={cn('flex h-9 w-9 items-center justify-center', className)} {...props}>
            <MoreHorizontal className="h-4 w-4" />
            <span className="sr-only">More pages</span>
        </span>
    </li>
);
PaginationEllipsis.displayName = 'PaginationEllipsis';

export { Pagination };