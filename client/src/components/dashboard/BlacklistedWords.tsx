import React, { useEffect, useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle, Copy, Save, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CustomPagination } from "@/components/ui/custom-pagination";
import { blacklistedWordsAPI } from "@/lib/api";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguageStore } from "@/store/languageStore";
import { useTranslation } from "@/lib/translations";

interface BlacklistedWord {
  id: number;
  word: string;
  description: string;
  created_by: string;
  created_at: string;
}

export function BlacklistedWords() {
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);
  const [words, setWords] = useState<BlacklistedWord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [newWord, setNewWord] = useState('');
  const [newWordDescription, setNewWordDescription] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [allWords, setAllWords] = useState<BlacklistedWord[]>([]);
  const [isLoadingAllWords, setIsLoadingAllWords] = useState(false);
  const [limit, setLimit] = useState(10);
  const { toast } = useToast();

  const fetchBlacklistedWords = async (page = 1, searchTerm = '', itemsPerPage = limit) => {
    setIsLoading(true);
    try {
      const data = await blacklistedWordsAPI.getBlacklistedWords(page, searchTerm, itemsPerPage);

      console.log('API Response:', JSON.stringify(data, null, 2));

      // Handle all possible response formats
      if (data) {
        // Case 1: Standard API response with data property
        if (data.data) {
          // Ensure data.data is always an array
          const wordsList = Array.isArray(data.data) ? data.data : [];
          setWords(wordsList);

          // Handle pagination metadata
          if (data.meta && typeof data.meta.total === 'number' && typeof data.meta.page_size === 'number') {
            setTotalPages(Math.ceil(data.meta.total / data.meta.page_size));
          } else {
            setTotalPages(1);
          }
          setError(null);
        }
        // Case 2: Array returned directly
        else if (Array.isArray(data)) {
          setWords(data);
          setTotalPages(1);
          setError(null);
        }
        // Case 3: Empty response but not an error
        else if (Object.keys(data).length === 0) {
          setWords([]);
          setTotalPages(1);
          setError(null);
        }
        // Case 4: Unknown response format
        else {
          console.error('Unexpected API response format:', data);
          setWords([]);
          setTotalPages(1);
          setError('Unexpected response format');
        }
      } else {
        // Case 5: Null response (shouldn't happen with our error handling)
        console.error('Null API response');
        setWords([]);
        setTotalPages(1);
        setError('No data received from server');
      }
    } catch (err) {
      console.error('Error fetching blacklisted words:', err);
      setError('Failed to load blacklisted words. Please try again later.');
      // Ensure words is always an array even when error occurs
      setWords([]);
      setTotalPages(1);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAllBlacklistedWords = async () => {
    setIsLoadingAllWords(true);
    try {
      // This assumes your API supports getting all words or can be paginated
      // You may need to adjust this based on your actual API implementation
      const data = await blacklistedWordsAPI.getAllBlacklistedWords(1000);

      if (data && data.data && Array.isArray(data.data)) {
        setAllWords(data.data);
      } else if (Array.isArray(data)) {
        setAllWords(data);
      } else {
        setAllWords([]);
        toast({
          title: t("warning"),
          description: t("couldNotFetchAllBlacklistedWords"),
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error('Error fetching all blacklisted words:', err);
      toast({
        title: t("error"),
        description: t("failedToFetchAllBlacklistedWords"),
        variant: "destructive",
      });
    } finally {
      setIsLoadingAllWords(false);
    }
  };

  const addBlacklistedWord = async () => {
    if (!newWord.trim()) {
      toast({
        title: t("error"),
        description: t("wordCannotBeEmpty"),
        variant: "destructive",
      });
      return;
    }

    try {
      await blacklistedWordsAPI.addBlacklistedWord(newWord.trim(), newWordDescription.trim());

      toast({
        title: t("success"),
        description: t("wordAddedToBlacklist"),
      });

      setNewWord('');
      setNewWordDescription('');
      fetchBlacklistedWords(1, searchTerm, limit);
    } catch (err) {
      console.error('Error adding blacklisted word:', err);
      toast({
        title: t("error"),
        description: t("failedToAddWordToBlacklist"),
        variant: "destructive",
      });
    }
  };

  const deleteBlacklistedWord = async (id: number) => {
    try {
      await blacklistedWordsAPI.deleteBlacklistedWord(id);

      toast({
        title: t("success"),
        description: t("wordRemovedFromBlacklist"),
      });

      fetchBlacklistedWords(page, searchTerm, limit);
    } catch (err) {
      console.error('Error deleting blacklisted word:', err);
      toast({
        title: t("error"),
        description: t("failedToRemoveWordFromBlacklist"),
        variant: "destructive",
      });
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchBlacklistedWords(1, searchTerm, limit);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    fetchBlacklistedWords(newPage, searchTerm, limit);
  };

  const handleLimitChange = (newLimit: string) => {
    const limitValue = parseInt(newLimit);
    setLimit(limitValue);
    setPage(1);
    fetchBlacklistedWords(1, searchTerm, limitValue);
  };

  const copyToClipboard = async (text: string, successMessage: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied",
        description: successMessage,
      });
    } catch (err) {
      console.error('Error copying to clipboard:', err);
      toast({
        title: t("error"),
        description: t("failedToCopyToClipboard"),
        variant: "destructive",
      });
    }
  };

  const copyWordToClipboard = (word: BlacklistedWord) => {
    copyToClipboard(word.word, `"${word.word}" copied to clipboard`);
  };

  const copyTableToClipboard = () => {
    const tableText = words.map(word => word.word).join(',');
    copyToClipboard(tableText, "Words on current page copied to clipboard");
  };

  const copyAllWordsToClipboard = async () => {
    if (allWords.length === 0) {
      await fetchAllBlacklistedWords();
    }

    const allWordsText = allWords.map(word => word.word).join(',');
    copyToClipboard(allWordsText, "All blacklisted words copied to clipboard");
  };

  useEffect(() => {
    fetchBlacklistedWords(page, searchTerm, limit);
    fetchAllBlacklistedWords();

    // Check if user is authenticated
    const token = localStorage.getItem('token');
    if (!token && window.location.pathname !== '/login') {
      console.log('No authentication token, redirecting to login');
      window.location.href = '/login';
    }
  }, []);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('blacklistedWords')}</CardTitle>
          <CardDescription>
            {t('manageBlacklistedWords')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <form onSubmit={handleSearch} className="flex items-center gap-2">
                <Input
                  type="text"
                  placeholder={t('searchWords')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="max-w-sm"
                />
                <Button type="submit">{t('search')}</Button>
              </form>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyTableToClipboard}
                  disabled={words.length === 0 || isLoading}
                >
                  <Copy className="mr-2 h-4 w-4" /> {t('copyCurrentPage')}
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyAllWordsToClipboard}
                  disabled={isLoadingAllWords}
                >
                  <Copy className="mr-2 h-4 w-4" /> {t('copyAllWords')}
                </Button>
              </div>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <div className="flex justify-between items-center mt-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">{t('itemsPerPage')}:</span>
                    <Select
                      value={limit.toString()}
                      onValueChange={handleLimitChange}
                    >
                      <SelectTrigger className="w-[80px]">
                        <SelectValue placeholder="10" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5</SelectItem>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="25">25</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                        <SelectItem value="100">100</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {totalPages > 1 && (
                    <CustomPagination
                      currentPage={page}
                      totalPages={totalPages}
                      onPageChange={handlePageChange}
                    />
                  )}
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[60px]">#</TableHead>
                      <TableHead className="max-w-[200px]">{t('word')}</TableHead>
                      <TableHead className="max-w-[300px]">{t('description')}</TableHead>
                      <TableHead>{t('dateAdded')}</TableHead>
                      <TableHead className="w-[150px]">{t('actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8">
                          {t('loading')}
                        </TableCell>
                      </TableRow>
                    ) : words.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8">
                          {t('noBlacklistedWords')}
                        </TableCell>
                      </TableRow>
                    ) : (
                      words.map((word, index) => (
                        <TableRow key={word.id}>
                          <TableCell>{(page - 1) * limit + index + 1}</TableCell>
                          <TableCell className="font-medium break-words whitespace-normal max-w-[200px]">{word.word}</TableCell>
                          <TableCell className="break-words whitespace-normal max-w-[300px]">{word.description}</TableCell>
                          <TableCell>
                            {new Date(word.created_at).toLocaleTimeString()},
                            {new Date(word.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => copyWordToClipboard(word)}
                                title="Copy word"
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => deleteBlacklistedWord(word.id)}
                                title="Delete word"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              <div>
                <div className="space-y-4 border rounded-md p-4">
                  <h3 className="text-lg font-medium">{t('addUpdateWord')}</h3>
                  <div className="space-y-2">
                    <Input
                      type="text"
                      placeholder={t('enterWordToBlacklist')}
                      value={newWord}
                      onChange={(e) => setNewWord(e.target.value)}
                    />
                    <Textarea
                      placeholder={t('descriptionOptional')}
                      value={newWordDescription}
                      onChange={(e) => setNewWordDescription(e.target.value)}
                      rows={3}
                    />
                    <Button className="w-full" onClick={addBlacklistedWord}>
                      <Save className="mr-2 h-4 w-4" /> {t('save')}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 