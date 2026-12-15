<?php

namespace App\Services;

/**
 * Priority Engine
 *
 * Formula:  Priority Score = (Urgency × 0.425) + (Impact × 0.425) + (WaitTimeScore × 0.15)
 *
 * Weights:  Urgency 42.5% | Impact 42.5% | WaitTime 15%
 *
 * ┌─────────────────────────────────────────────────────────────────────┐
 * │ Urgency (1–6)  — chosen by the requestor          weight: 42.5%   │
 * │  6  Disrupts ongoing class / exam                                  │
 * │  5  Disrupts a scheduled activity soon                             │
 * │  4  Affects work, time-crucial                                     │
 * │  3  Affects work but not time-critical                             │
 * │  2  Minor inconvenience                                            │
 * │  1  No immediate effect                                            │
 * ├─────────────────────────────────────────────────────────────────────┤
 * │ Impact (1–5)  — AUTO-ASSIGNED from department     weight: 42.5%   │
 * │  5  FAO / OOR / MIS Office  (core institutional operations)        │
 * │  4  Admin / HED             (broad operational impact)             │
 * │  3  HRD                     (internal ops, workarounds exist)      │
 * │  2  OSA                     (student services, limited impact)     │
 * │  1  (default for unknown)                                          │
 * ├─────────────────────────────────────────────────────────────────────┤
 * │ WaitTimeScore — derived from estimated minutes    weight: 15%     │
 * │   0–10 min → 1                                                     │
 * │  11–20 min → 2                                                     │
 * │  21–30 min → 3                                                     │
 * │  31–40 min → 4                                                     │
 * │  41+   min → 5                                                     │
 * ├─────────────────────────────────────────────────────────────────────┤
 * │ Priority Level                                                      │
 * │  4.00–5.00 → urgent   (Critical)                                   │
 * │  3.00–3.99 → high                                                  │
 * │  2.00–2.99 → medium                                                │
 * │  1.00–1.99 → low                                                   │
 * └─────────────────────────────────────────────────────────────────────┘
 */
class PriorityEngine
{
    /** Department → Impact score mapping. */
    private const DEPARTMENT_IMPACT = [
        // Critical (5) — core institutional operations
        'Finance and Accounting Office (FAO)' => 5,
        'Office of the Registrar (OOR)'       => 5,
        'MIS Office'                          => 5,

        // High (4) — broad operational impact
        'Admin'                               => 4,
        'Higher Education Department (HED)'   => 4,

        // Moderate (3) — internal ops, workarounds usually exist
        'Human Resources Department (HRD)'    => 3,

        // Low (2) — student services, limited operational impact
        'Office of the Student Affairs (OSA)' => 2,
    ];

    /**
     * Auto-assign impact score from department.
     */
    public static function impactFromDepartment(string $department): int
    {
        return self::DEPARTMENT_IMPACT[$department] ?? 1;
    }

    /**
     * Derive the wait-time band score from estimated minutes.
     */
    public static function waitTimeScore(int $minutes): int
    {
        return match (true) {
            $minutes <= 10 => 1,
            $minutes <= 20 => 2,
            $minutes <= 30 => 3,
            $minutes <= 40 => 4,
            default        => 5,
        };
    }

    /**
     * Baseline estimated minutes per service category.
     * Janitorial is intentionally excluded from the system.
     */
    private const CATEGORY_BASE_MINUTES = [
        'Technical Support'     => 30,
        'Network Support'       => 45,
        'Hardware Repair'       => 60,
        'Software Installation' => 20,
        'Electrical'            => 60,
        'Plumbing'              => 45,
        'Carpentry'             => 90,
        'Aircon Maintenance'    => 60,
        'Other'                 => 30,
    ];

    /**
     * Keyword rules that adjust the baseline estimate.
     * Each entry: [pattern, delta_minutes, reason]
     */
    private const KEYWORD_ADJUSTMENTS = [
        ['/\b(not turning on|dead|no power|won\'?t boot|won\'t start|doesn\'?t turn on)\b/i',              +30, 'likely hardware replacement needed'],
        ['/\b(whole lab|entire floor|multiple (units|computers|pcs)|all units|all computers)\b/i',         +20, 'wider scope — multiple units affected'],
        ['/\b(slow|lag(ging)?|frozen|freezing|hanging|hangs|unresponsive)\b/i',                            +10, 'needs extended diagnosis'],
        ['/\b(reinstall|reformat|format|fresh install|clean install)\b/i',                                 +25, 'full OS / software reinstall'],
        ['/\b(no internet|no wifi|no wi-fi|no connection|can\'?t connect|cannot connect|disconnected|no signal|wifi not working|wi-fi not working|internet down|no network|internet (is )?not working)\b/i', +20, 'ISP check + router/switch diagnosis'],
        ['/\b(simple|quick fix|just need to|minor issue|minor problem|small issue)\b/i',                   -10, 'requestor flagged as simple'],
        ['/\b(password|reset password|unlock account|unlock|forgot password|access (issue|problem))\b/i', -15, 'quick account/credential fix'],
    ];

    /**
     * Estimate wait time (minutes) from category + description.
     *
     * @return array{minutes: int, baseline: int, adjustment: int, reasons: string[]}
     */
    public static function estimateWaitTime(string $category, string $description): array
    {
        $baseline   = self::CATEGORY_BASE_MINUTES[$category] ?? 30;
        $adjustment = 0;
        $reasons    = [];

        foreach (self::KEYWORD_ADJUSTMENTS as [$pattern, $delta, $reason]) {
            if (preg_match($pattern, $description)) {
                $adjustment += $delta;
                $reasons[]   = ($delta > 0 ? '+' : '') . $delta . ' min: ' . $reason;
            }
        }

        $minutes = max(5, $baseline + $adjustment);

        return [
            'minutes'    => $minutes,
            'baseline'   => $baseline,
            'adjustment' => $adjustment,
            'reasons'    => $reasons,
        ];
    }

    /**
     * Compute the priority score (2 decimal places).
     *
     * Weights: Urgency 42.5% | Impact 42.5% | WaitTime 15%
     */
    public static function score(int $urgency, int $impact, int $estimatedMinutes): float
    {
        $waitScore = self::waitTimeScore($estimatedMinutes);

        return round(($urgency * 0.425) + ($impact * 0.425) + ($waitScore * 0.15), 2);
    }

    /**
     * Map a numeric score to the priority enum value.
     */
    public static function level(float $score): string
    {
        return match (true) {
            $score >= 4.00 => 'urgent',  // "Critical" in spec
            $score >= 3.00 => 'high',
            $score >= 2.00 => 'medium',
            default        => 'low',
        };
    }

    /**
     * Full computation from raw inputs. Returns score + level + breakdown.
     *
     * @return array{score: float, level: string, impact: int, wait_score: int}
     */
    public static function compute(
        int    $urgency,
        string $department,
        int    $estimatedMinutes,
    ): array {
        $impact    = self::impactFromDepartment($department);
        $waitScore = self::waitTimeScore($estimatedMinutes);
        $score     = round(($urgency * 0.425) + ($impact * 0.425) + ($waitScore * 0.15), 2);

        return [
            'score'      => $score,
            'level'      => self::level($score),
            'impact'     => $impact,
            'wait_score' => $waitScore,
        ];
    }

    // =========================================================================
    // MAX-HEAP CONSTRUCTION & EXTRACTION
    // =========================================================================
    //
    // The pending work order queue is maintained as a max-heap ordered by
    // priority_score. The heap property guarantees that the work order with
    // the highest score is always at index 0 (the root), so a technician
    // accepting the next job always gets the most critical one.
    //
    // Heap invariant: parent.score >= children.score for every node.
    //
    // Complexity:
    //   buildHeap()  → O(n)        — heapify-down from last internal node
    //   extractMax() → O(log n)    — remove root, sift last element down
    //   insert()     → O(log n)    — append and sift up
    // =========================================================================

    /**
     * Build a max-heap from an unordered array of work order rows.
     *
     * Each element must have a numeric 'priority_score' key.
     * Returns the heap as a zero-indexed array (index 0 = highest priority).
     *
     * @param  array<int, array{priority_score: float, ...}>  $orders
     * @return array<int, array{priority_score: float, ...}>
     */
    public static function buildHeap(array $orders): array
    {
        $n = count($orders);

        // Start from the last internal node and heapify downward.
        // Last internal node index = floor((n - 2) / 2)
        for ($i = (int) floor(($n - 2) / 2); $i >= 0; $i--) {
            $orders = self::heapifyDown($orders, $i, $n);
        }

        return $orders;
    }

    /**
     * Extract the maximum element (root) from the heap.
     *
     * Swaps the root with the last element, reduces heap size by one,
     * then restores the heap property by sifting the new root down.
     *
     * @param  array<int, array{priority_score: float, ...}>  $heap
     * @return array{
     *   max:  array{priority_score: float, ...}|null,
     *   heap: array<int, array{priority_score: float, ...}>
     * }
     */
    public static function extractMax(array $heap): array
    {
        $n = count($heap);

        if ($n === 0) {
            return ['max' => null, 'heap' => []];
        }

        $max     = $heap[0];
        $heap[0] = $heap[$n - 1];
        array_pop($heap);

        $heap = self::heapifyDown($heap, 0, $n - 1);

        return ['max' => $max, 'heap' => $heap];
    }

    /**
     * Insert a new work order into an existing heap.
     *
     * Appends the element then sifts it up to restore the heap property.
     *
     * @param  array<int, array{priority_score: float, ...}>  $heap
     * @param  array{priority_score: float, ...}              $order
     * @return array<int, array{priority_score: float, ...}>
     */
    public static function insertIntoHeap(array $heap, array $order): array
    {
        $heap[] = $order;
        $heap   = self::heapifyUp($heap, count($heap) - 1);

        return $heap;
    }

    /**
     * Sift element at index $i downward to restore the max-heap property.
     * Used after extraction (root removal) and during buildHeap.
     *
     * @param  array<int, array{priority_score: float, ...}>  $heap
     * @return array<int, array{priority_score: float, ...}>
     */
    private static function heapifyDown(array $heap, int $i, int $size): array
    {
        while (true) {
            $largest = $i;
            $left    = 2 * $i + 1;
            $right   = 2 * $i + 2;

            if ($left < $size && self::isHigherPriority($heap[$left], $heap[$largest])) {
                $largest = $left;
            }

            if ($right < $size && self::isHigherPriority($heap[$right], $heap[$largest])) {
                $largest = $right;
            }

            if ($largest === $i) break;

            // Swap
            [$heap[$i], $heap[$largest]] = [$heap[$largest], $heap[$i]];
            $i = $largest;
        }

        return $heap;
    }

    /**
     * Sift element at index $i upward to restore the max-heap property.
     * Used after insertion.
     *
     * @param  array<int, array{priority_score: float, ...}>  $heap
     * @return array<int, array{priority_score: float, ...}>
     */
    private static function heapifyUp(array $heap, int $i): array
    {
        while ($i > 0) {
            $parent = (int) floor(($i - 1) / 2);

            if (! self::isHigherPriority($heap[$i], $heap[$parent])) {
                break;
            }

            // Swap child with parent
            [$heap[$i], $heap[$parent]] = [$heap[$parent], $heap[$i]];
            $i = $parent;
        }

        return $heap;
    }

    /**
     * Comparison function that determines whether work order $a should be
     * served before work order $b in the queue.
     *
     * Primary key:   priority_score descending  (higher score = more critical)
     * Tie-break key: created_at ascending       (earlier timestamp = served first)
     *
     * The tie-breaking rule is embedded directly in this comparison rather than
     * being handled as a separate step. Whenever two work orders share the same
     * Priority Score, the one with the earlier timestamp is treated as higher
     * priority, keeping the queue consistent with the department's existing
     * First-Come, First-Served practice when urgency and impact are otherwise equal.
     *
     * @param  array{priority_score: float, created_at: string, ...}  $a
     * @param  array{priority_score: float, created_at: string, ...}  $b
     */
    private static function isHigherPriority(array $a, array $b): bool
    {
        if ($a['priority_score'] !== $b['priority_score']) {
            return $a['priority_score'] > $b['priority_score'];
        }

        // Equal scores — earlier submission wins (FCFS tie-break)
        return ($a['created_at'] ?? '') < ($b['created_at'] ?? '');
    }
}
