import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ChangeEvent, useEffect, useState, KeyboardEvent, useRef } from 'react';
import { numberRegex } from '../../../../utils/constants/app-regex';
import { AppFilter } from '../../../../utils/types/apiTypes';
import './Pagination.css';

/* types */

interface PaginationProps {
    totalCount: number;
    filter: AppFilter;
    handlePageChange: (filter: AppFilter) => void;
}

interface PaginationContent {
    showPagination: boolean;
    showCount: boolean;
}

interface PaginationNavigation {
    left: boolean;
    right: boolean;
}

export default function Pagination({ filter, totalCount, handlePageChange }: PaginationProps) {
    /* constants */

    // contains the maximum number of pages that is possible for the given count
    const maxPage = useRef(0);

    /* states */

    // conditional details for the pagination.
    const [contentDetails, setContentDetails] = useState<PaginationContent>({
        showPagination: false,
        showCount: false,
    });

    // conditional details for the move back and forward button
    const [navigationDetails, setNavigationDetails] = useState<PaginationNavigation>({
        left: false,
        right: false,
    });

    // contains current page details.
    const [currentPage, setCurrentPage] = useState(1);

    // contains error message for incorrect page number
    const [errorMessage, setErrorMessage] = useState('');

    /* utility functions */

    // update conditional navigation details
    function updateNavigation(updatedPage: number) {
        let left = true,
            right = true;

        // disable move back button if the current page is the first page
        updatedPage === 1 && (left = false);

        // disable move forward button if the current page is the last page
        updatedPage === maxPage.current && (right = false);

        // in the case user inputs page number manually.
        if (updatedPage > maxPage.current) {
            left = false;
            right = false;
        }

        setNavigationDetails({ left, right });
    }

    // handle manual input change.
    function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
        const value = event.target.value;

        // validate against a regex and update only if valid
        // allow empty value
        if (!value || numberRegex.test(value)) {
            setCurrentPage(Number(value));
        }
    }

    // handle 'enter' key press
    function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'Enter') {
            // validate page number
            if (currentPage && currentPage <= maxPage.current) {
                handlePageChange({ page: currentPage });
                setErrorMessage('');
            } else {
                setErrorMessage('Invalid page number');
            }

            // update navigation conditions.
            updateNavigation(currentPage);
        }
    }

    function moveOnePageBack() {
        // calculate the value.
        const updatedValue = currentPage - 1 ? currentPage - 1 : 1;

        // update local states
        updateNavigation(updatedValue);
        setCurrentPage(updatedValue);

        // update filter in the parent.
        handlePageChange({ page: updatedValue });
    }

    function moveOnePageForward() {
        // calculate the value.
        const updatedValue = currentPage + 1;

        // update local states
        updateNavigation(updatedValue);
        setCurrentPage(updatedValue);

        // update filter in the parent.
        handlePageChange({ page: updatedValue });
    }

    /* use-effect hooks */

    useEffect(() => {
        const { count: filterCount = 0, page = 0 } = filter;

        if (filterCount && page) {
            const updatedContentDetails: Partial<PaginationContent> = {};
            let maxPageValue = 0;
            
            // show the pagination component only if it has at-least two pages
            updatedContentDetails.showPagination = totalCount > filterCount;

            // don't show count details if total count is zero
            updatedContentDetails.showCount = totalCount !== 0;

            // calculate maximum number of pages that is possible for the given count
            maxPageValue = Math.floor(totalCount/ filterCount) + (totalCount % filterCount === 0 ? 0 : 1);
            
            // update local states.
            maxPage.current = maxPageValue;
            setCurrentPage(page);
            updateNavigation(page);
            setContentDetails((prev) => ({ ...prev, ...updatedContentDetails }));
        }
    }, [filter, totalCount]);

    return (
        <div className="flex items-center justify-between bg-white p-1">
            {contentDetails.showPagination && (
                <div className="flex flex-1 justify-between sm:hidden">
                    <a
                        href="#"
                        className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                        Previous
                    </a>
                    <a
                        href="#"
                        className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                        Next
                    </a>
                </div>
            )}

            <div className="hidden sm:flex sm:items-center sm:flex-1 sm:justify-between">
                {contentDetails.showCount && (
                    <p className="text-sm">
                        Total <span className="font-medium">{totalCount}</span> {totalCount === 1 ? 'item' : 'items'}
                    </p>
                )}

                {contentDetails.showPagination && (
                    <div className="relative">
                        <nav aria-label="Pagination" className="isolate inline-flex -space-x-px rounded-md shadow-xs">
                            <button
                                className={`app-highlight-transition pagination-item${
                                    navigationDetails.left ? '' : '-disabled'
                                } inline-flex items-center rounded-l-md ring-1 ring-gray-300 ring-inset focus:z-20 focus:outline-offset-0`}
                                onClick={moveOnePageBack}
                                disabled={!navigationDetails.left}
                            >
                                <span className="sr-only">Previous</span>
                                <ChevronLeft />
                            </button>

                            <input
                                className="pagination-input ring-1 ring-gray-300 ring-inset focus:z-20 focus:outline-none"
                                value={currentPage}
                                title="Press enter to change entered page"
                                onChange={handleInputChange}
                                onKeyDown={handleKeyDown}
                            />

                            <button
                                className={`app-highlight-transition pagination-item${
                                    navigationDetails.right ? '' : '-disabled'
                                } inline-flex items-center rounded-r-md ring-1 ring-gray-300 ring-inset focus:z-20 focus:outline-offset-0`}
                                onClick={moveOnePageForward}
                                disabled={!navigationDetails.right}
                            >
                                <span className="sr-only">Next</span>
                                <ChevronRight />
                            </button>
                        </nav>

                        {errorMessage && <span className="pagination-error">{errorMessage}</span>}
                    </div>
                )}
            </div>
        </div>
    );
}
