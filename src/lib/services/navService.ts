/**
 * Navigation Service
 * Manages menu items and navigation structure
 * Replaces Angular NavService
 */

export interface Menu {
  path?: string;
  title?: string;
  type?: string;
  icon?: string;
  badgeType?: string;
  badgeValue?: string;
  active?: boolean;
  megaMenu?: boolean;
  megaMenuType?: "small" | "medium" | "large";
  bookmark?: boolean;
  children?: Menu[];
}

class NavService {
  private MENUITEMS: Menu[] = [
    {
      title: "SHOP WOMEN",
      path: "/luxury/shopping/collection/women",
      megaMenu: true,
      megaMenuType: "small",
      type: "sub",
      children: [],
    },
    {
      title: "SHOP MEN",
      path: "/luxury/shopping/collection/men",
      megaMenu: true,
      megaMenuType: "small",
      type: "sub",
      children: [],
    },
    {
      title: "SHOP GIRL",
      path: "/luxury/shopping/collection/girl",
      megaMenu: true,
      megaMenuType: "small",
      type: "sub",
      children: [],
    },
    {
      title: "SHOP BOY",
      path: "/luxury/shopping/collection/boy",
      megaMenu: true,
      megaMenuType: "small",
      type: "sub",
      children: [],
    },
    {
      title: "SHOP LIFESTYLE",
      path: "/luxury/shopping/collection/lifestyle",
      megaMenu: true,
      megaMenuType: "small",
      type: "sub",
      children: [],
    },
  ];

  private _items: Menu[] = this.MENUITEMS;
  private listeners: Set<(items: Menu[]) => void> = new Set();

  /**
   * Get current menu items
   */
  get items(): Menu[] {
    return this._items;
  }

  /**
   * Subscribe to menu items changes
   */
  subscribe(callback: (items: Menu[]) => void): () => void {
    this.listeners.add(callback);
    // Immediately call with current items
    callback(this._items);

    // Return unsubscribe function
    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * Update menu items and notify subscribers
   */
  private updateItems(items: Menu[]): void {
    this._items = items;
    this.listeners.forEach((callback) => callback(items));
  }

  /**
   * Set menu categories from API data
   * This will be called when categories are loaded from API
   */
  async setMenuCategories(
    categories: any[],
    genders: any[],
    subcategories: any[]
  ): Promise<void> {
    const genderTitleMap: Record<string, string> = {
      WOMEN: "SHOP WOMEN",
      MEN: "SHOP MEN",
      GIRL: "SHOP GIRL",
      BOY: "SHOP BOY",
      LIFESTYLE: "SHOP LIFESTYLE",
    };

    // Reset children for all menu items
    this.MENUITEMS.forEach((item) => {
      item.children = [];
    });

    genders.forEach((gender) => {
      // Convert gender name to uppercase for lookup
      const genderNameUpper = gender.name.toUpperCase();
      const categoryList = categories.filter(
        (c: any) => c.genderId === gender.id
      );
      const menuItem = this.MENUITEMS.find(
        (t) => t.title === genderTitleMap[genderNameUpper]
      );

      if (menuItem) {
        categoryList.forEach((cate: any) => {
          const subcateList = subcategories.filter(
            (sub: any) => sub.parentCate === cate._id
          );
          // Use lowercase gender name for path
          const genderPathSegment = gender.name.toLowerCase();

          const subMenu = subcateList.map((subcate: any) => ({
            path: `/luxury/shopping/collection/${genderPathSegment}/${cate._id}/${subcate._id}`,
            title: subcate.name.en.toUpperCase(),
            type: "link",
          }));

          menuItem.children?.push({
            path: `/luxury/shopping/collection/${genderPathSegment}/${cate._id}`,
            title: cate.name.en.toUpperCase(),
            type: "link",
            children: subMenu,
          });
        });
      }
    });

    this.updateItems([...this.MENUITEMS]);
  }
}

// Export singleton instance
export const navService = new NavService();

