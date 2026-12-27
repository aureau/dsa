export const containsDuplicate = {
  id: "contains-duplicate",
  title: "Contains Duplicate",
  prompt: "Given an integer array nums, return true if any value appears more than once. Otherwise, return false.",
  examples: [
    { input: "nums = [3, 5, 2, 3]", output: "true" },
    { input: "nums = [1, 2, 3, 4]", output: "false" },
  ],
  constraints: ["1 ≤ nums.length ≤ 100,000", "−10⁹ ≤ nums[i] ≤ 10⁹"],
  hint: "If your baseline searches earlier values for every number, how many earlier values could it have to inspect?",
  reference: {
    naive: {
      technique: "Compare pairs",
      structure: "Input array",
      operations: "For each index, compare its value with every later value. Return true on a match, or false after all comparisons.",
      time: "O(n²) worst case",
      space: "O(1)",
      note: "A growing seen list is also valid if you search before appending. Each search can scan the whole list, so the total is O(n²) time and O(n) extra space. At n = 100,000, an all-distinct input can require roughly 5 billion comparisons.",
    },
    optimal: {
      technique: "One-pass membership check",
      structure: "Hash set",
      operations: "For each value, check whether it is already in the set. If found, return true. Otherwise insert it. Return false after the scan.",
      time: "O(n) expected",
      space: "O(n)",
      note: "Check before inserting. If you insert first, the lookup finds the current value, even for the single-element input [7].",
    },
  },
};

const validAnagram = {
  id: "valid-anagram",
  title: "Valid Anagram",
  prompt: "Given two strings s and t, return true if they contain the same characters with the same frequencies, regardless of order. Otherwise, return false.",
  examples: [
    { input: 's = "listen", t = "silent"', output: "true" },
    { input: 's = "hello", t = "world"', output: "false" },
  ],
  constraints: ["1 ≤ s.length, t.length ≤ 50,000", "Both strings contain only lowercase English letters."],
  hint: "What could you record for each letter to compare the strings without caring about their order?",
  reference: {
    naive: {
      technique: "Sort and compare",
      structure: "Two sortable character arrays",
      operations: "Reject unequal lengths. Make a character array from each string, sort both, and compare them element by element.",
      time: "O(n log n)",
      space: "O(n) for the copies",
      note: "Here n is the common length. Sorting does more work than counting frequencies over a fixed alphabet.",
    },
    optimal: {
      technique: "Frequency counting",
      structure: "26 counters or a character frequency map",
      operations: "Reject unequal lengths. Increment the counter for each letter in s and decrement it for each letter in t. Check that every counter is zero.",
      time: "O(n)",
      space: "O(1) with a fixed alphabet",
      note: "The constraints bound the number of counters to 26. With a variable alphabet, the map could grow with the number of distinct characters.",
    },
  },
};

const twoSum = {
  id: "two-sum",
  title: "Two Sum",
  prompt: "Given an integer array nums and a target, return the indices of two distinct elements whose sum equals the target. Exactly one valid pair exists.",
  examples: [
    { input: "nums = [2, 7, 11, 15], target = 9", output: "[0, 1]" },
    { input: "nums = [3, 2, 4], target = 6", output: "[1, 2]" },
  ],
  constraints: ["2 ≤ nums.length ≤ 100,000", "−10⁹ ≤ nums[i] ≤ 10⁹", "An index can be used once."],
  hint: "For the current number, what single other value would give you the target?",
  reference: {
    naive: {
      technique: "Compare pair sums",
      structure: "Input array",
      operations: "For each index, add its value to each later value. Return the two indices whose sum is the target.",
      time: "O(n²) worst case",
      space: "O(1)",
      note: "You repeat a linear search for a partner for each candidate.",
    },
    optimal: {
      technique: "One-pass complement lookup",
      structure: "Hash map from value to prior index",
      operations: "At each index, subtract the current value from target. Look up the difference. Return the stored index and current index if found. Otherwise store the current value and index.",
      time: "O(n) expected",
      space: "O(n)",
      note: "The map stores the index needed for the output. Checking before storing prevents the current index from being used twice.",
    },
  },
};

const intersection = {
  id: "intersection-of-two-arrays",
  title: "Intersection of Two Arrays",
  prompt: "Return the values that appear in both integer arrays nums1 and nums2. Include each shared value once. The output can be in any order.",
  examples: [
    { input: "nums1 = [1, 2, 2, 1], nums2 = [2, 2]", output: "[2]" },
    { input: "nums1 = [4, 9, 5], nums2 = [9, 4, 9, 8, 4]", output: "[4, 9]" },
  ],
  constraints: [
    "1 ≤ nums1.length, nums2.length ≤ 100,000",
    "−10⁹ ≤ nums1[i], nums2[i] ≤ 10⁹",
    "Use n and m for the two input lengths.",
  ],
  hint: "How could you avoid rescanning one array while also preventing duplicate output?",
  reference: {
    naive: {
      technique: "Compare across arrays",
      structure: "Input arrays and a result set",
      operations: "For each value in the first array, scan the second and put any match into a result set. Return the set’s values as an array.",
      time: "O(nm) worst-case scan, expected O(1) insertions",
      space: "O(min(n, m)) for the result set",
      note: "With large inputs, repeatedly scanning the second array dominates. The result set deduplicates matches.",
    },
    optimal: {
      technique: "Set membership with removal",
      structure: "Hash set of the smaller array",
      operations: "Put the smaller array’s values in a set. Scan the larger array. When a value is found in the set, append it to the output and remove it from the set.",
      time: "O(n + m) expected",
      space: "O(min(n, m)) excluding the output",
      note: "Removing a match ensures it is emitted once even if it repeats in the larger array.",
    },
  },
};

const majorityElement = {
  id: "majority-element",
  title: "Majority Element",
  prompt: "Return the value that appears more than half the time in an integer array nums. A majority value is guaranteed to exist.",
  examples: [
    { input: "nums = [3, 2, 3]", output: "3" },
    { input: "nums = [2, 2, 1, 1, 1, 2, 2]", output: "2" },
  ],
  constraints: ["1 ≤ nums.length ≤ 100,000", "−10⁹ ≤ nums[i] ≤ 10⁹"],
  hint: "What could you carry forward during the scan to avoid counting the same value from scratch?",
  reference: {
    naive: {
      technique: "Count each candidate",
      structure: "Input array and a counter",
      operations: "For each candidate value, scan the array and count its occurrences. Return a value whose count exceeds half the length.",
      time: "O(n²) worst case",
      space: "O(1)",
      note: "Each candidate can trigger another full scan, including candidates you have already counted.",
    },
    optimal: {
      technique: "Running frequency counts",
      structure: "Hash map from value to count",
      operations: "Scan the array once and increment the count for each value. Return a value as soon as its count exceeds half the length.",
      time: "O(n) expected",
      space: "O(n)",
      note: "Boyer–Moore majority vote is a valid O(n)-time, O(1)-space alternative under the majority guarantee.",
    },
  },
};

export const deck = [validAnagram, containsDuplicate, twoSum, intersection, majorityElement];
