'use client';
import React, { useEffect, useState } from 'react';
import { ReactGoogleReviews } from 'react-google-reviews';
import Div from '../Div';
import SectionHeading from '../SectionHeading';
import Spacing from '../Spacing';
import './google-reviews.scss';

const DEFAULT_FEATURABLE_ID = '6c1c61fe-2d0d-4e42-b87b-8512f3bf83d6';

function GoogleLogoIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

export default function GoogleReviews({
  featurableId = DEFAULT_FEATURABLE_ID,
}) {
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState(null);
  const [config, setConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [viewport, setViewport] = useState({ maxItems: 3, key: 'lg' });

  useEffect(() => {
    function updateViewport() {
      const width = window.innerWidth;
      if (width <= 640) {
        setViewport({ maxItems: 1, key: 'xs' });
      } else if (width < 768) {
        setViewport({ maxItems: 1, key: 'sm' });
      } else if (width < 992) {
        setViewport({ maxItems: 2, key: 'md' });
      } else {
        setViewport({ maxItems: 3, key: 'lg' });
      }
    }

    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function fetchFeaturableReviews() {
      try {
        setIsLoading(true);
        setHasError(false);

        const res = await fetch(
          `https://api.featurable.com/v2/widgets/${featurableId}`,
          { method: 'GET' }
        );

        if (!res.ok) {
          throw new Error(`Featurable API error: ${res.status}`);
        }

        const data = await res.json();

        if (!data?.success || !data?.widget) {
          throw new Error('Invalid Featurable response');
        }

        const mappedReviews = (data.widget.reviews || [])
          .map((r) => ({
            reviewId: r.id,
            reviewer: {
              profilePhotoUrl: r.author?.avatarUrl || r.author?.photoUrl || '',
              displayName: r.author?.name || 'Anonymous',
              isAnonymous: !r.author?.name,
            },
            starRating: r.rating?.value ?? 5,
            comment: r.text || '',
            createTime: r.publishedAt || r.createdAt || null,
            updateTime: r.publishedAt || r.updatedAt || null,
          }))
          .sort((a, b) => {
            const dateA = a.createTime ? new Date(a.createTime).getTime() : 0;
            const dateB = b.createTime ? new Date(b.createTime).getTime() : 0;
            return dateB - dateA;
          });

        if (isMounted) {
          setReviews(mappedReviews);
          setSummary(data.widget.gbpLocationSummary || null);
          setConfig(data.widget.config || null);
        }
      } catch (err) {
        if (isMounted) {
          setHasError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (featurableId) {
      fetchFeaturableReviews();
    }

    return () => {
      isMounted = false;
    };
  }, [featurableId]);

  const rating = summary?.rating ?? 0;
  const reviewsCount = summary?.reviewsCount ?? reviews.length;
  const writeAReviewUri = summary?.writeAReviewUri || null;
  const starPercent = Math.min(100, Math.max(0, (rating / 5) * 100));

  return (
    <Div className="cs-gradient_bg_1 cs-shape_wrap_3 cs-parallax cs-google_reviews_wrap">
      <Spacing lg="110" md="70" />
      <Div className="cs-shape_3 cs-to_up">
        <img src="/images/shape_1.svg" alt="Shape" />
      </Div>
      <Div className="container">
        <SectionHeading
          title={config?.title || 'What Our Customers Are Saying'}
          subtitle="Google Reviews"
          variant="cs-style1 text-center"
        />
        <Spacing lg="60" md="40" />

        <Div className="widget">
          {!isLoading && !hasError && summary && (
            <Div className="summary-bar">
              <Div className="summary-bar__info">
                <Div className="summary-bar__brand">
                  <GoogleLogoIcon className="summary-bar__icon" />
                  <Div>
                    <p className="summary-bar__title">Google Rating</p>
                    <Div className="summary-bar__rating-row">
                      <span className="summary-bar__score">
                        {Number(rating).toFixed(1)}
                      </span>
                      <span
                        className="summary-bar__stars"
                        aria-label={`${rating} out of 5 stars`}
                      >
                        <span className="summary-bar__stars-empty">★★★★★</span>
                        <span
                          className="summary-bar__stars-filled"
                          style={{ width: `${starPercent}%` }}
                        >
                          ★★★★★
                        </span>
                      </span>
                      <span className="summary-bar__count">
                        Based on {reviewsCount} reviews
                      </span>
                    </Div>
                  </Div>
                </Div>
              </Div>

              {writeAReviewUri && (
                <a
                  href={writeAReviewUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="summary-bar__btn"
                >
                  Write a review
                </a>
              )}
            </Div>
          )}

          {hasError ? (
            <p className="text-center cs-m0" style={{ color: '#e5e7eb', padding: '40px 0' }}>
              Unable to load Google reviews at the moment.
            </p>
          ) : (
            <ReactGoogleReviews
              key={viewport.key}
              layout="carousel"
              reviews={reviews}
              isLoading={isLoading}
              theme="dark"
              nameDisplay={config?.name_display || 'firstAndLastInitials'}
              dateDisplay={config?.date_display || 'relative'}
              maxCharacters={config?.max_characters || 255}
              carouselAutoplay={config?.carousel_autoplay ?? true}
              carouselSpeed={config?.carousel_speed || 5000}
              maxItems={viewport.maxItems}
              showDots={false}
              logoVariant="icon"
              hideEmptyReviews={true}
              carouselClassName="cs-google_reviews_carousel"
              reviewCardClassName="review"
              reviewCardDarkStyle={{
                backgroundColor: 'black',
                borderColor: '#262626',
              }}
              carouselBtnClassName="cs-google_reviews_carousel_btn"
              carouselBtnDarkStyle={{
                backgroundColor: 'black',
                color: '#ffffff',
                border: '1px solid #333333',
              }}
              reviewTextDarkStyle={{
                color: '#e5e7eb',
                fontSize: '15px',
                lineHeight: '1.65',
              }}
              reviewerNameDarkStyle={{
                color: '#ffffff',
                fontSize: '15px',
              }}
              reviewerDateDarkStyle={{
                color: '#9ca3af',
                fontSize: '13px',
              }}
              reviewerProfileImageStyle={{
                objectFit: 'cover',
              }}
              reviewReadMoreDarkStyle={{
                color: '#ff4a17',
                fontSize: '14px',
                padding: 0,
              }}
              loaderLabelStyle={{
                color: '#ffffff',
              }}
            />
          )}
        </Div>
      </Div>
      <Spacing lg="110" md="70" />
    </Div>
  );
}
