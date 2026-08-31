import transportImage from "../assets/transport photo.avif";
import electricityImage from "../assets/electricity.jpg";
import foodImage from "../assets/food photo.jpg";
import shoppingImage from "../assets/shopping photo.avif";
import homeAppliancesImage from "../assets/home appliance photo.webp";
import wasteImage from "../assets/waste management photo.jpg";
import sustainabilityImage from "../assets/sustainability.jpg";

/**
 * Category-aware imagery for Milestone 3 cards, recommendations and articles.
 * Keep this mapping in one place so a category never receives an unrelated image.
 */
export const getCategoryImage = (category) => {
  const customImage = typeof category === "object" ? String(category?.imageUrl || "").trim() : "";
  if (customImage) return customImage;

  const key = typeof category === "string"
    ? category.toLowerCase().trim()
    : `${category?.categoryCode || ""} ${category?.categoryName || ""}`.toLowerCase().trim();

  if (key.includes("transport") || key.includes("travel") || key.includes("commut") || key.includes("vehicle")) {
    return transportImage;
  }

  if (key.includes("electric") || key.includes("energy") || key.includes("power")) {
    return electricityImage;
  }

  if (key.includes("food") || key.includes("meal") || key.includes("diet")) {
    return foodImage;
  }

  if (
    key.includes("shopping") ||
    key.includes("grocery") ||
    key.includes("retail") ||
    key.includes("purchase")
  ) {
    return shoppingImage;
  }

  if (
    key.includes("waste") ||
    key.includes("recycle") ||
    key.includes("garbage") ||
    key.includes("disposal")
  ) {
    return wasteImage;
  }

  if (
    key.includes("home") ||
    key.includes("household") ||
    key.includes("domestic") ||
    key.includes("appliance") ||
    key.includes("air conditioning") ||
    key.includes("cooling")
  ) {
    return homeAppliancesImage;
  }

  // Water does not have a dedicated asset yet; nature is a better neutral
  // fallback than showing an unrelated transport/electricity image.
  if (key.includes("water")) return sustainabilityImage;

  return sustainabilityImage;
};

/**
 * Some older articles may contain the generic sustainability placeholder.
 * If the stored URL is clearly that placeholder, replace it with the
 * category-specific image. Explicit non-placeholder article images are kept.
 */
export const isGenericArticleImage = (image = "") => {
  const value = String(image).toLowerCase();
  return !value || value.includes("sustainability.jpg") || value.includes("nature.jpg");
};

export const getArticleImage = (article) => {
  if (article?.coverImage && !isGenericArticleImage(article.coverImage)) {
    return article.coverImage;
  }
  return getCategoryImage(article?.category || "");
};
